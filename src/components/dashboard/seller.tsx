"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { ProductGrid } from "@/components/product/product-card";
import { Avatar, Empty, Rating, Stars, StatusBadge } from "@/components/ui/misc";
import { ConfirmModal, Modal } from "@/components/ui/modal";
import { api, errorText } from "@/lib/api";
import { money, plural, shortDate } from "@/lib/format";
import type { Creator, Paged, ProductCardData, Review } from "@/lib/types";
import { DownloadList } from "./buyer";
import { MonthlyBars } from "./charts";
import {
  asOptions, DataTable, FilterSelect, LoadError, PageTitle, Panel, Stats, TableSearch, Thumb, useTable,
} from "./parts";
import { ProductInfo } from "./product-info";
import { ProfilePage } from "./profile-form";

interface SellerStats {
  products: { total: number; approved: number; pending: number; rejected: number };
  averageRating: number;
  ratingCount: number;
  totalSales: number;
  gross: number;
  commission: number;
  net: number;
  monthly: { month: string; sales: number; gross: number; net: number }[];
  bestSellers: { _id: string; name: string; thumbnail: string; sales: number; net: number }[];
}

const useSellerStats = () =>
  useQuery({ queryKey: ["stats", "seller"], queryFn: () => api<SellerStats>("/stats/seller") });

export function SellerOverview() {
  const stats = useSellerStats();
  if (stats.isError) return <LoadError error={stats.error} retry={() => stats.refetch()} />;
  if (!stats.data) return <div className="skeleton h-96 w-full" />;
  const data = stats.data;
  return (
    <>
      <PageTitle title="Overview" text="Your store, calculated from paid orders.">
        <Link href="/dashboard/seller/products/add" className="btn btn-accent">Add Product</Link>
      </PageTitle>
      <Stats
        items={[
          { label: "Total products", value: data.products.total },
          { label: "Approved", value: data.products.approved },
          { label: "Pending", value: data.products.pending },
          { label: "Rejected", value: data.products.rejected },
          { label: "Total sales", value: data.totalSales },
          { label: "Estimated earnings", value: money(data.net), note: "After 10% commission" },
          { label: "Gross sales", value: money(data.gross) },
          {
            label: "Average rating",
            value: data.ratingCount ? data.averageRating.toFixed(1) : "None",
            note: plural(data.ratingCount, "review"),
          },
        ]}
      />
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Sales per month">
          <MonthlyBars data={data.monthly} field="sales" label="Sales" />
        </Panel>
        <Panel title="Earnings per month">
          <MonthlyBars data={data.monthly} field="net" label="Earnings" currency />
        </Panel>
        <Panel title="Best-selling products" className="xl:col-span-2">
          {data.bestSellers.length ? (
            <ol className="divide-y divide-base-300">
              {data.bestSellers.map((product) => (
                <li key={product._id} className="flex flex-wrap items-center justify-between gap-4 py-3">
                  <Thumb src={product.thumbnail} name={product.name} sub={plural(product.sales, "sale")} />
                  <span className="font-semibold tabular-nums">{money(product.net)} earned</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="muted">Your best sellers will appear after the first sale.</p>
          )}
        </Panel>
      </div>
    </>
  );
}

export function SellerProducts() {
  const client = useQueryClient();
  const table = useTable<ProductCardData>("seller-products", "/seller/products");
  const [viewing, setViewing] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{ product: ProductCardData; action: "archive" | "restore" | "delete" } | null>(null);
  const act = useMutation({
    mutationFn: ({ product, action }: NonNullable<typeof confirm>) =>
      action === "delete"
        ? api(`/seller/products/${product._id}`, { method: "DELETE" })
        : api(`/seller/products/${product._id}/archive`, { method: "PATCH", body: { archived: action === "archive" } }),
    onSuccess: (_data, { action }) => {
      toast.success({ delete: "Product deleted", archive: "Product archived", restore: "Product sent for review" }[action]);
      setConfirm(null);
      void client.invalidateQueries({ queryKey: ["seller-products"] });
      void client.invalidateQueries({ queryKey: ["stats"] });
    },
    onError: (error) => toast.error(errorText(error)),
  });
  const texts = {
    delete: ["Delete this product?", "It leaves the shop for good. Buyers who already paid can still download it.", "Delete product"],
    archive: ["Archive this product?", "It leaves the shop, but stays here so you can bring it back later.", "Archive product"],
    restore: ["Bring this product back?", "An Admin will check it again before it goes on sale.", "Send for review"],
  } as const;
  return (
    <>
      <PageTitle title="My Products" text="Everything you uploaded, with its review status.">
        <Link href="/dashboard/seller/products/add" className="btn btn-accent">Add Product</Link>
      </PageTitle>
      <DataTable
        table={table}
        noun="products"
        empty="No products here yet."
        toolbar={
          <>
            <TableSearch label="Search by product name" value={table.filters.search ?? ""} onSearch={(value) => table.setFilter("search", value)} />
            <FilterSelect label="All statuses" value={table.filters.status ?? ""} options={asOptions(["pending", "approved", "rejected", "archived"])} onChange={(value) => table.setFilter("status", value)} />
          </>
        }
        columns={[
          {
            head: "Product",
            cell: (product) => (
              <>
                <Thumb src={product.thumbnail} name={product.name} />
                {product.rejectionReason && (
                  <p className="mt-2 max-w-sm text-sm text-error">
                    <span className="font-semibold">Rejected: </span>
                    {product.rejectionReason}
                  </p>
                )}
              </>
            ),
          },
          { head: "Category", cell: (product) => product.category?.name },
          { head: "Price", align: "right", cell: (product) => money(product.effectivePrice) },
          { head: "Sales", align: "right", cell: (product) => product.totalSales },
          { head: "Rating", cell: (product) => <span className="whitespace-nowrap"><Rating value={product.ratingAvg} count={product.ratingCount} /></span> },
          { head: "Status", cell: (product) => <StatusBadge status={product.status} /> },
          { head: "Created", cell: (product) => <span className="whitespace-nowrap">{shortDate(product.createdAt)}</span> },
          {
            head: "Actions",
            cell: (product) => (
              <div className="flex gap-1">
                <button type="button" className="btn btn-outline btn-xs" onClick={() => setViewing(product._id)}>View</button>
                <Link href={`/dashboard/seller/products/${product._id}/edit`} className="btn btn-outline btn-xs">Edit</Link>
                <button type="button" className="btn btn-ghost btn-xs" onClick={() => setConfirm({ product, action: product.status === "archived" ? "restore" : "archive" })}>
                  {product.status === "archived" ? "Restore" : "Archive"}
                </button>
                <button type="button" className="btn btn-ghost btn-xs text-error" onClick={() => setConfirm({ product, action: "delete" })}>Delete</button>
              </div>
            ),
          },
        ]}
      />
      {viewing && (
        <Modal title="Product details" wide onClose={() => setViewing(null)}>
          <ProductInfo path={`/seller/products/${viewing}`} />
        </Modal>
      )}
      {confirm && (
        <ConfirmModal
          title={texts[confirm.action][0]}
          text={`${confirm.product.name}. ${texts[confirm.action][1]}`}
          action={texts[confirm.action][2]}
          danger={confirm.action === "delete"}
          busy={act.isPending}
          onConfirm={() => act.mutate(confirm)}
          onClose={() => setConfirm(null)}
        />
      )}
    </>
  );
}

interface Sale {
  _id: string;
  orderNo: string;
  paidAt: string;
  product: string;
  thumbnail: string;
  quantity: number;
  gross: number;
  commission: number;
  net: number;
}
type SaleTotals = { totals: { gross: number; commission: number; net: number } };

export function Sales() {
  const table = useTable<Sale, SaleTotals>("sales", "/stats/seller/sales");
  return (
    <>
      <PageTitle title="Sales" text="Each line is one of your products in a paid order." />
      <DataTable
        table={table}
        noun="sales"
        empty="No sales yet. They appear here as soon as a payment is confirmed."
        columns={[
          { head: "Order ID", cell: (sale) => <span className="font-semibold">{sale.orderNo}</span> },
          { head: "Product", cell: (sale) => <Thumb src={sale.thumbnail} name={sale.product} /> },
          { head: "Purchase date", cell: (sale) => <span className="whitespace-nowrap">{shortDate(sale.paidAt)}</span> },
          { head: "Quantity", align: "right", cell: (sale) => sale.quantity },
          { head: "Gross sale", align: "right", cell: (sale) => money(sale.gross) },
          { head: "Commission", align: "right", cell: (sale) => money(sale.commission) },
          { head: "Net earnings", align: "right", cell: (sale) => <span className="font-semibold">{money(sale.net)}</span> },
        ]}
      />
    </>
  );
}

export function Earnings() {
  const table = useTable<Sale, SaleTotals>("sales", "/stats/seller/sales");
  const stats = useSellerStats();
  const totals = table.query.data?.totals;
  return (
    <>
      <PageTitle title="Earnings" text="PixelMart keeps 10% of each successful sale and you earn 90%. Payouts to a bank are not automated." />
      <div className="mb-6">
        <Stats
          items={[
            { label: "Gross sales", value: money(totals?.gross ?? 0) },
            { label: "Platform commission", value: money(totals?.commission ?? 0), note: "10%" },
            { label: "Net earnings", value: money(totals?.net ?? 0), note: "90%" },
            { label: "Paid sales", value: table.query.data?.meta.total ?? 0 },
          ]}
        />
      </div>
      {stats.data && (
        <Panel title="Net earnings per month" className="mb-6">
          <MonthlyBars data={stats.data.monthly} field="net" label="Net earnings" currency />
        </Panel>
      )}
      <h2 className="mb-4 text-lg font-bold">Earnings history</h2>
      <DataTable
        table={table}
        noun="payments"
        empty="Your earnings history starts with your first paid order."
        columns={[
          { head: "Date", cell: (sale) => <span className="whitespace-nowrap">{shortDate(sale.paidAt)}</span> },
          { head: "Order ID", cell: (sale) => sale.orderNo },
          { head: "Product", cell: (sale) => sale.product },
          { head: "Gross", align: "right", cell: (sale) => money(sale.gross) },
          { head: "Commission", align: "right", cell: (sale) => `−${money(sale.commission)}` },
          { head: "You earned", align: "right", cell: (sale) => <span className="font-semibold">{money(sale.net)}</span> },
        ]}
      />
    </>
  );
}

export function SellerReviews() {
  const table = useTable<Review, { products: { _id: string; name: string }[] }>("seller-reviews", "/seller/reviews");
  return (
    <>
      <PageTitle title="Reviews" text="What buyers wrote about your products. Only buyers and Admins can change a review." />
      <DataTable
        table={table}
        noun="reviews"
        empty="No reviews match."
        toolbar={
          <>
            <FilterSelect label="All products" value={table.filters.productId ?? ""} options={(table.query.data?.products ?? []).map((product) => ({ value: product._id, label: product.name }))} onChange={(value) => table.setFilter("productId", value)} />
            <FilterSelect label="All ratings" value={table.filters.rating ?? ""} options={[5, 4, 3, 2, 1].map((value) => ({ value: String(value), label: plural(value, "star") }))} onChange={(value) => table.setFilter("rating", value)} />
          </>
        }
        columns={[
          { head: "Product", cell: (review) => <Thumb src={review.product?.thumbnail ?? ""} name={review.product?.name ?? "Removed product"} /> },
          {
            head: "Reviewer",
            cell: (review) => (
              <span className="flex items-center gap-2 whitespace-nowrap">
                <Avatar name={review.reviewer?.name ?? "Buyer"} image={review.reviewer?.image} className="size-8 text-xs" />
                {review.reviewer?.name ?? "Former member"}
              </span>
            ),
          },
          { head: "Rating", cell: (review) => <Stars value={review.rating} /> },
          { head: "Comment", cell: (review) => <p className="min-w-64 max-w-md">{review.comment}</p> },
          { head: "Date", cell: (review) => <span className="whitespace-nowrap">{shortDate(review.createdAt)}</span> },
        ]}
      />
    </>
  );
}

export function Library() {
  return (
    <>
      <PageTitle title="My Library" text="Products you bought before your account became a Seller account." />
      <DownloadList />
    </>
  );
}

export function SellerProfile() {
  return <ProfilePage>{(profile) => <PublicPreview id={profile._id} />}</ProfilePage>;
}

function PublicPreview({ id }: { id: string }) {
  const data = useQuery({
    queryKey: ["creator", id],
    queryFn: () => api<{ creator: Creator; products: Paged<ProductCardData> }>(`/creators/${id}`, { open: true }),
  });
  return (
    <section className="mt-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-bold">Your public profile</h2>
        <Link href={`/creators/${id}`} className="btn btn-outline btn-sm">Open public page</Link>
      </div>
      {data.isPending && <div className="skeleton h-72 w-full" />}
      {data.isError && <LoadError error={data.error} retry={() => data.refetch()} />}
      {data.data && (
        <>
          <div className="panel mb-6 flex flex-wrap items-center gap-5 p-6">
            <Avatar name={data.data.creator.name} image={data.data.creator.image} className="size-16 text-lg" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-xl font-bold">{data.data.creator.name}</p>
              <p className="muted mt-1 text-pretty">{data.data.creator.bio || "Add a bio so buyers know who you are."}</p>
            </div>
            <p className="tabular-nums">{plural(data.data.creator.productCount, "approved product")}</p>
          </div>
          {data.data.products.items.length ? (
            <ProductGrid products={data.data.products.items} />
          ) : (
            <Empty title="No approved products yet" text="Approved products are listed on your public profile." />
          )}
        </>
      )}
    </section>
  );
}
