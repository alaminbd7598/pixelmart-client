"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import { Field } from "@/components/ui/field";
import { Avatar, Stars, StatusBadge } from "@/components/ui/misc";
import { ConfirmModal, Modal } from "@/components/ui/modal";
import { api, errorText } from "@/lib/api";
import { money, plural, shortDate } from "@/lib/format";
import type { Category, Review, SellerApplication } from "@/lib/types";
import { CategoryBars, MonthlyBars, MonthlyLine } from "./charts";
import {
  asOptions, DataTable, Details, FilterSelect, LoadError, PageTitle, Panel, Stats, TableSearch, useTable,
} from "./parts";

interface AdminStats {
  totalUsers: number;
  totalSellers: number;
  totalBuyers: number;
  totalProducts: number;
  pendingProducts: number;
  pendingApplications: number;
  totalOrders: number;
  paidOrders: number;
  grossRevenue: number;
  commission: number;
  monthly: { month: string; sales: number; revenue: number }[];
  signups: { month: string; users: number }[];
  categories: { name: string; count: number }[];
}

export function AdminOverview() {
  const stats = useQuery({ queryKey: ["stats", "admin"], queryFn: () => api<AdminStats>("/stats/admin") });
  if (stats.isError) return <LoadError error={stats.error} retry={() => stats.refetch()} />;
  if (!stats.data) return <div className="skeleton h-96 w-full" />;
  const data = stats.data;
  return (
    <>
      <PageTitle title="Overview" text="Live numbers from the marketplace database." />
      {(data.pendingProducts > 0 || data.pendingApplications > 0) && (
        <p className="mb-6 flex flex-wrap items-center gap-x-6 gap-y-2 rounded-box bg-warning/20 px-5 py-4 font-medium">
          Waiting for you:
          {data.pendingProducts > 0 && (
            <Link href="/dashboard/admin/products" className="link">{plural(data.pendingProducts, "product")}</Link>
          )}
          {data.pendingApplications > 0 && (
            <Link href="/dashboard/admin/sellers" className="link">{plural(data.pendingApplications, "seller application")}</Link>
          )}
        </p>
      )}
      <Stats
        items={[
          { label: "Total users", value: data.totalUsers },
          { label: "Sellers", value: data.totalSellers },
          { label: "Buyers", value: data.totalBuyers },
          { label: "Total products", value: data.totalProducts },
          { label: "Pending approvals", value: data.pendingProducts },
          { label: "Total orders", value: data.totalOrders, note: `${data.paidOrders} paid` },
          { label: "Verified gross revenue", value: money(data.grossRevenue) },
          { label: "Platform commission", value: money(data.commission) },
        ]}
      />
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Revenue per month">
          <MonthlyBars data={data.monthly} field="revenue" label="Revenue" currency />
        </Panel>
        <Panel title="Products sold per month">
          <MonthlyBars data={data.monthly} field="sales" label="Products sold" />
        </Panel>
        <Panel title="New users per month">
          <MonthlyLine data={data.signups} field="users" label="New users" />
        </Panel>
        <Panel title="Products by category">
          <CategoryBars data={data.categories} />
        </Panel>
      </div>
    </>
  );
}

export function AdminSellers() {
  const client = useQueryClient();
  const table = useTable<SellerApplication>("applications", "/admin/seller-applications");
  const [viewing, setViewing] = useState<SellerApplication | null>(null);
  const [rejecting, setRejecting] = useState<SellerApplication | null>(null);
  const decide = useMutation({
    mutationFn: ({ id, ...body }: { id: string; status: "approved" | "rejected"; note?: string }) =>
      api(`/admin/seller-applications/${id}`, { method: "PATCH", body }),
    onSuccess: (_data, { status }) => {
      toast.success(status === "approved" ? "Approved. This user is now a Seller" : "Application rejected");
      setViewing(null);
      setRejecting(null);
      for (const key of ["applications", "stats", "users"]) void client.invalidateQueries({ queryKey: [key] });
    },
    onError: (error) => toast.error(errorText(error)),
  });
  return (
    <>
      <PageTitle title="Seller Applications" text="Approving an application changes the user's role to Seller." />
      <DataTable
        table={table}
        noun="applications"
        empty="No applications here."
        toolbar={
          <>
            <TableSearch label="Search by store name" value={table.filters.search ?? ""} onSearch={(value) => table.setFilter("search", value)} />
            <FilterSelect label="All statuses" value={table.filters.status ?? ""} options={asOptions(["pending", "approved", "rejected"])} onChange={(value) => table.setFilter("status", value)} />
          </>
        }
        columns={[
          {
            head: "Applicant",
            cell: (item) => (
              <span className="flex items-center gap-3">
                <Avatar name={item.user?.name ?? "User"} image={item.user?.image} />
                <span>
                  <span className="block font-semibold">{item.user?.name ?? "Deleted user"}</span>
                  <span className="muted text-sm">{item.user?.email}</span>
                </span>
              </span>
            ),
          },
          { head: "Store", cell: (item) => item.storeName },
          { head: "Sent", cell: (item) => <span className="whitespace-nowrap">{shortDate(item.createdAt)}</span> },
          { head: "Status", cell: (item) => <StatusBadge status={item.status} /> },
          {
            head: "Actions",
            cell: (item) => (
              <div className="flex gap-1">
                <button type="button" className="btn btn-outline btn-xs" onClick={() => setViewing(item)}>Review</button>
                {item.status === "pending" && (
                  <>
                    <button type="button" className="btn btn-primary btn-xs" disabled={decide.isPending} onClick={() => decide.mutate({ id: item._id, status: "approved" })}>Approve</button>
                    <button type="button" className="btn btn-ghost btn-xs text-error" onClick={() => setRejecting(item)}>Reject</button>
                  </>
                )}
              </div>
            ),
          },
        ]}
      />
      {viewing && (
        <Modal title={viewing.storeName} wide onClose={() => setViewing(null)}>
          <Details
            rows={[
              ["Applicant", `${viewing.user?.name} (${viewing.user?.email})`],
              ["Status", <StatusBadge key="status" status={viewing.status} />],
              ["Will sell", viewing.productTypes.join(", ")],
              ["Phone", viewing.phone],
              ["Portfolio", viewing.portfolioUrl ? <a key="link" className="link" href={viewing.portfolioUrl} target="_blank" rel="noreferrer nofollow">{viewing.portfolioUrl}</a> : "Not given"],
              ["Description", <span key="text" className="whitespace-pre-line font-normal">{viewing.storeDescription}</span>],
              ...(viewing.reviewNote ? ([["Rejection reason", viewing.reviewNote]] as [string, string][]) : []),
            ]}
          />
          {viewing.status === "pending" && (
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="btn btn-ghost text-error" onClick={() => { setRejecting(viewing); setViewing(null); }}>Reject</button>
              <button type="button" className="btn btn-primary" disabled={decide.isPending} onClick={() => decide.mutate({ id: viewing._id, status: "approved" })}>Approve as Seller</button>
            </div>
          )}
        </Modal>
      )}
      {rejecting && (
        <ConfirmModal
          title="Reject this application?"
          text={`${rejecting.storeName} will see your reason and can apply again.`}
          reasonLabel="Reason for the applicant"
          action="Reject application"
          busy={decide.isPending}
          onConfirm={(note) => decide.mutate({ id: rejecting._id, status: "rejected", note })}
          onClose={() => setRejecting(null)}
        />
      )}
    </>
  );
}

export function AdminCategories() {
  const client = useQueryClient();
  const categories = useQuery({ queryKey: ["admin-categories"], queryFn: () => api<Category[]>("/admin/categories") });
  const done = (text: string) => {
    toast.success(text);
    void client.invalidateQueries({ queryKey: ["admin-categories"] });
    void client.invalidateQueries({ queryKey: ["categories"] });
  };
  const add = useMutation({
    mutationFn: (body: object) => api("/admin/categories", { method: "POST", body }),
    onSuccess: () => done("Category added"),
    onError: (error) => toast.error(errorText(error)),
  });
  const toggle = useMutation({
    mutationFn: (category: Category) =>
      api(`/admin/categories/${category._id}`, { method: "PATCH", body: { active: !category.active } }),
    onSuccess: () => done("Category updated"),
    onError: (error) => toast.error(errorText(error)),
  });
  return (
    <>
      <PageTitle title="Categories" text="Sellers can choose from active categories only." />
      <div className="grid items-start gap-6 xl:grid-cols-[1.7fr_1fr]">
        {categories.isError ? (
          <LoadError error={categories.error} retry={() => categories.refetch()} />
        ) : (
          <ul className="panel divide-y divide-base-300 px-5">
            {categories.isPending && <li className="skeleton my-5 h-40" />}
            {categories.data?.map((category) => (
              <li key={category._id} className="flex items-center justify-between gap-4 py-4">
                <span>
                  <span className="block font-semibold">{category.name}</span>
                  <span className="muted text-sm">{category.description}</span>
                </span>
                <label className="flex shrink-0 items-center gap-3 text-sm">
                  {category.active ? "Active" : "Hidden"}
                  <input type="checkbox" className="toggle toggle-primary" checked={category.active} disabled={toggle.isPending} aria-label={`${category.name} is active`} onChange={() => toggle.mutate(category)} />
                </label>
              </li>
            ))}
          </ul>
        )}
        <form
          className="panel space-y-5 p-6"
          onSubmit={(event) => {
            event.preventDefault();
            const form = event.currentTarget;
            const values = new FormData(form);
            add.mutate({ name: values.get("name"), description: values.get("description") }, { onSuccess: () => form.reset() });
          }}
        >
          <h2 className="text-lg font-bold">Add a category</h2>
          <Field label="Name" name="name" minLength={2} maxLength={40} required />
          <Field label="Description" name="description" maxLength={160} optional />
          <button className="btn btn-accent" disabled={add.isPending}>Add category</button>
        </form>
      </div>
    </>
  );
}

export function AdminReviews() {
  const client = useQueryClient();
  const table = useTable<Review>("admin-reviews", "/admin/reviews");
  const [removing, setRemoving] = useState<Review | null>(null);
  const remove = useMutation({
    mutationFn: ({ id, reason }: { id: string; reason: string }) =>
      api(`/admin/reviews/${id}/remove`, { method: "PATCH", body: { reason } }),
    onSuccess: () => {
      toast.success("Review removed");
      setRemoving(null);
      void client.invalidateQueries({ queryKey: ["admin-reviews"] });
    },
    onError: (error) => toast.error(errorText(error)),
  });
  return (
    <>
      <PageTitle title="Reviews" text="Remove a review only when it breaks the rules. The buyer sees your reason." />
      <DataTable
        table={table}
        noun="reviews"
        empty="No reviews match."
        toolbar={
          <>
            <TableSearch label="Search in comments" value={table.filters.search ?? ""} onSearch={(value) => table.setFilter("search", value)} />
            <FilterSelect label="All ratings" value={table.filters.rating ?? ""} options={[5, 4, 3, 2, 1].map((value) => ({ value: String(value), label: plural(value, "star") }))} onChange={(value) => table.setFilter("rating", value)} />
            <FilterSelect label="All reviews" value={table.filters.status ?? ""} options={asOptions(["visible", "removed"])} onChange={(value) => table.setFilter("status", value)} />
          </>
        }
        columns={[
          { head: "Reviewer", cell: (review) => <span className="font-semibold">{review.reviewer?.name ?? "Former member"}</span> },
          { head: "Product", cell: (review) => <span className="line-clamp-2 min-w-40">{review.product?.name ?? "Removed product"}</span> },
          { head: "Rating", cell: (review) => <Stars value={review.rating} /> },
          {
            head: "Comment",
            cell: (review) => (
              <div className="min-w-64 max-w-md">
                <p>{review.comment}</p>
                {review.moderationReason && <p className="mt-1 text-sm text-error">Removed: {review.moderationReason}</p>}
              </div>
            ),
          },
          { head: "Date", cell: (review) => <span className="whitespace-nowrap">{shortDate(review.createdAt)}</span> },
          { head: "Status", cell: (review) => <StatusBadge status={review.status} /> },
          {
            head: "Actions",
            cell: (review) =>
              review.status === "visible" && (
                <button type="button" className="btn btn-ghost btn-xs text-error" onClick={() => setRemoving(review)}>Remove</button>
              ),
          },
        ]}
      />
      {removing && (
        <ConfirmModal
          title="Remove this review?"
          text="It disappears from the product page and no longer counts in the rating."
          reasonLabel="Moderation reason"
          action="Remove review"
          busy={remove.isPending}
          onConfirm={(reason) => remove.mutate({ id: removing._id, reason })}
          onClose={() => setRemoving(null)}
        />
      )}
    </>
  );
}
