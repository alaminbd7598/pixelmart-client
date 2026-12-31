"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { DownloadButton } from "@/components/product/download-button";
import { ProductGrid } from "@/components/product/product-card";
import { DeleteReviewModal, ReviewModal } from "@/components/product/review-form";
import { Empty, Stars, StatusBadge } from "@/components/ui/misc";
import { api } from "@/lib/api";
import { fileSize, money, plural, shortDate } from "@/lib/format";
import type { Download, Order, Review } from "@/lib/types";
import { useSavedList } from "@/lib/use-cart";
import { OrderModal } from "./order-details";
import { DataTable, LoadError, PageTitle, Panel, Stats, Thumb, useTable } from "./parts";

interface BuyerStats {
  totalPurchases: number;
  totalSpent: number;
  downloadable: number;
  totalReviews: number;
  recentPurchases: { _id: string; orderNo: string; paidAt: string; total: number; items: { name: string; thumbnail: string }[] }[];
  recentDownloads: { productId: string; name: string; thumbnail: string; lastDownloadedAt: string }[];
}

export function BuyerOverview() {
  const stats = useQuery({ queryKey: ["stats", "buyer"], queryFn: () => api<BuyerStats>("/stats/buyer") });
  if (stats.isError) return <LoadError error={stats.error} retry={() => stats.refetch()} />;
  if (!stats.data) return <div className="skeleton h-96 w-full" />;
  const data = stats.data;
  return (
    <>
      <PageTitle title="Overview" text="Your purchases, downloads and reviews at a glance." />
      <Stats
        items={[
          { label: "Total purchases", value: data.totalPurchases },
          { label: "Total spent", value: money(data.totalSpent) },
          { label: "Downloadable products", value: data.downloadable },
          { label: "Reviews written", value: data.totalReviews },
        ]}
      />
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Panel title="Recent purchases" action={<Link href="/dashboard/buyer/purchases" className="link text-sm">See all</Link>}>
          {data.recentPurchases.length ? (
            <ul className="divide-y divide-base-300">
              {data.recentPurchases.map((order) => (
                <li key={order._id} className="flex items-center justify-between gap-4 py-3">
                  <Thumb
                    src={order.items[0].thumbnail}
                    name={order.items.length > 1 ? `${order.items[0].name} and ${order.items.length - 1} more` : order.items[0].name}
                    sub={shortDate(order.paidAt)}
                  />
                  <span className="font-semibold tabular-nums">{money(order.total)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">
              Nothing bought yet. <Link href="/explore" className="link">Explore products</Link>
            </p>
          )}
        </Panel>
        <Panel title="Recently downloaded" action={<Link href="/dashboard/buyer/downloads" className="link text-sm">See all</Link>}>
          {data.recentDownloads.length ? (
            <ul className="divide-y divide-base-300">
              {data.recentDownloads.map((item) => (
                <li key={item.productId} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <Thumb src={item.thumbnail} name={item.name} sub={shortDate(item.lastDownloadedAt)} />
                  <DownloadButton productId={item.productId} className="btn btn-outline btn-sm" />
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">Files you download will be listed here.</p>
          )}
        </Panel>
      </div>
    </>
  );
}

export function Purchases() {
  const table = useTable<Order>("purchases", "/orders");
  const [open, setOpen] = useState<Order | null>(null);
  return (
    <>
      <PageTitle title="My Purchases" text="Every order you placed, with its payment status." />
      <DataTable
        table={table}
        noun="orders"
        empty="You have no orders yet."
        columns={[
          { head: "Order ID", cell: (order) => <span className="font-semibold">{order.orderNo}</span> },
          { head: "Purchase date", cell: (order) => <span className="whitespace-nowrap">{shortDate(order.paidAt ?? order.createdAt)}</span> },
          {
            head: "Products",
            cell: (order) => <span className="line-clamp-2 min-w-48">{order.items.map((item) => item.name).join(", ")}</span>,
          },
          { head: "Total", align: "right", cell: (order) => money(order.total) },
          { head: "Payment", cell: (order) => <StatusBadge status={order.payment.status} /> },
          { head: "Order", cell: (order) => <StatusBadge status={order.status} /> },
          {
            head: "Actions",
            cell: (order) => (
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setOpen(order)}>
                View details
              </button>
            ),
          },
        ]}
      />
      {open && <OrderModal order={open} onClose={() => setOpen(null)} />}
    </>
  );
}

export function DownloadList() {
  const downloads = useQuery({ queryKey: ["downloads"], queryFn: () => api<Download[]>("/orders/downloads") });
  if (downloads.isError) return <LoadError error={downloads.error} retry={() => downloads.refetch()} />;
  if (!downloads.data) return <div className="skeleton h-72 w-full" />;
  if (!downloads.data.length) {
    return (
      <Empty title="No files yet" text="Files unlock here as soon as a payment is confirmed.">
        <Link href="/explore" className="btn btn-accent">Explore Products</Link>
      </Empty>
    );
  }
  return (
    <ul className="panel divide-y divide-base-300 px-5">
      {downloads.data.map((item) => (
        <li key={item.productId} className="flex flex-wrap items-center gap-x-6 gap-y-4 py-5">
          <div className="min-w-0 flex-1 basis-72">
            <Thumb src={item.thumbnail} name={item.name} sub={`by ${item.sellerName}`} />
            {item.hasUpdate && (
              <p className="mt-3 rounded-field bg-secondary px-3 py-2 text-sm">
                <span className="font-semibold">Update available: version {item.version}. </span>
                {item.releaseNote}
              </p>
            )}
          </div>
          <p className="muted text-sm">
            {item.fileType.toUpperCase()}, {fileSize(item.fileSize)}, version {item.version}
            <br />
            {item.downloadCount
              ? `Downloaded ${plural(item.downloadCount, "time")}, last on ${shortDate(item.lastDownloadedAt)}`
              : "Not downloaded yet"}
          </p>
          <DownloadButton productId={item.productId} />
        </li>
      ))}
    </ul>
  );
}

export function Downloads() {
  return (
    <>
      <PageTitle title="Downloads" text="Your files, ready whenever you need them. A download link works for five minutes." />
      <DownloadList />
    </>
  );
}

export function Wishlist() {
  const { items, query } = useSavedList("wishlist");
  return (
    <>
      <PageTitle title="Wishlist" text="Products you saved for later." />
      {query.isError ? (
        <LoadError error={query.error} retry={() => query.refetch()} />
      ) : query.isPending ? (
        <div className="skeleton h-72 w-full" />
      ) : items.length ? (
        <ProductGrid products={items} />
      ) : (
        <Empty title="Your wishlist is empty" text="Use the heart on a product to save it here.">
          <Link href="/explore" className="btn btn-accent">Explore Products</Link>
        </Empty>
      )}
    </>
  );
}

type Waiting = { _id: string; name: string; slug: string; thumbnail: string; paidAt: string };

export function MyReviews() {
  const data = useQuery({
    queryKey: ["my-reviews"],
    queryFn: () => api<{ reviews: Review[]; waiting: Waiting[] }>("/reviews/mine"),
  });
  const [writing, setWriting] = useState<{ productId: string; name: string; review?: Review } | null>(null);
  const [deleting, setDeleting] = useState<Review | null>(null);
  return (
    <>
      <PageTitle title="My Reviews" text="You can write one review for each product you bought." />
      {data.isError && <LoadError error={data.error} retry={() => data.refetch()} />}
      {data.isPending && <div className="skeleton h-72 w-full" />}
      {data.data && (
        <div className="space-y-6">
          {data.data.waiting.length > 0 && (
            <Panel title="Waiting for your review">
              <ul className="divide-y divide-base-300">
                {data.data.waiting.map((item) => (
                  <li key={item._id} className="flex flex-wrap items-center justify-between gap-4 py-3">
                    <Thumb src={item.thumbnail} name={item.name} sub={`Bought ${shortDate(item.paidAt)}`} />
                    <button type="button" className="btn btn-accent btn-sm" onClick={() => setWriting({ productId: item._id, name: item.name })}>
                      Write a review
                    </button>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
          <Panel title="Your reviews">
            {data.data.reviews.length ? (
              <ul className="divide-y divide-base-300">
                {data.data.reviews.map((review) => (
                  <li key={review._id} className="py-5 first:pt-0">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <p className="font-semibold">{review.product?.name ?? "Removed product"}</p>
                        <p className="mt-1 flex items-center gap-3">
                          <Stars value={review.rating} />
                          <span className="muted text-sm">{shortDate(review.updatedAt)}</span>
                        </p>
                      </div>
                      {review.status === "removed" ? (
                        <StatusBadge status="removed" />
                      ) : (
                        <div className="flex gap-2">
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => setWriting({ productId: review.productId, name: review.product?.name ?? "Product", review })}>
                            Edit
                          </button>
                          <button type="button" className="btn btn-ghost btn-sm text-error" onClick={() => setDeleting(review)}>
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                    <p className="mt-3 max-w-3xl whitespace-pre-line text-pretty">{review.comment}</p>
                    {review.moderationReason && (
                      <p className="mt-3 text-sm font-medium text-error">Removed by a moderator: {review.moderationReason}</p>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">You have not written a review yet.</p>
            )}
          </Panel>
        </div>
      )}
      {writing && (
        <ReviewModal productId={writing.productId} productName={writing.name} review={writing.review} onClose={() => setWriting(null)} />
      )}
      {deleting && <DeleteReviewModal review={deleting} onClose={() => setDeleting(null)} />}
    </>
  );
}
