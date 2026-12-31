"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Avatar, Stars } from "@/components/ui/misc";
import { Pagination } from "@/components/ui/pagination";
import { api, errorText } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { plural, shortDate } from "@/lib/format";
import type { Paged, ProductDetail, Review } from "@/lib/types";
import { useOwnership } from "./purchase-panel";
import { DeleteReviewModal, ReviewModal } from "./review-form";

export function ProductReviews({ product }: { product: ProductDetail }) {
  const { data: session } = useSession();
  const [page, setPage] = useState(1);
  const [modal, setModal] = useState<"write" | "delete" | null>(null);
  const ownership = useOwnership(product._id);
  const reviews = useQuery({
    queryKey: ["reviews", product._id, page],
    queryFn: () =>
      api<Paged<Review> & { spread: { rating: number; count: number }[] }>(
        `/reviews/product/${product._id}?page=${page}`,
        { open: true },
      ),
    placeholderData: keepPreviousData,
  });
  const mine = ownership.data?.review ?? null;
  const canReview = session?.user.role === "buyer" && ownership.data?.owned;
  const total = reviews.data?.meta.total ?? 0;

  return (
    <section aria-labelledby="reviews" className="grid gap-10 lg:grid-cols-[18rem_1fr]">
      <div>
        <h2 id="reviews" className="heading">
          Reviews
        </h2>
        {total > 0 && (
          <>
            <p className="mt-4 flex items-center gap-3">
              <span className="font-display text-4xl font-bold tabular-nums">{product.ratingAvg.toFixed(1)}</span>
              <span>
                <Stars value={product.ratingAvg} />
                <span className="muted block text-sm">{plural(total, "review")}</span>
              </span>
            </p>
            <ul className="mt-4 space-y-1.5">
              {reviews.data?.spread.map((row) => (
                <li key={row.rating} className="flex items-center gap-3 text-sm tabular-nums">
                  <span className="w-3">{row.rating}</span>
                  <progress className="progress progress-warning flex-1" value={row.count} max={total} aria-label={`${row.rating} stars: ${row.count}`} />
                  <span className="w-6 text-right">{row.count}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        {canReview && mine?.status !== "removed" && (
          <div className="mt-6 flex flex-wrap gap-2">
            <button type="button" className="btn btn-accent" onClick={() => setModal("write")}>
              {mine ? "Edit my review" : "Write a review"}
            </button>
            {mine && (
              <button type="button" className="btn btn-ghost" onClick={() => setModal("delete")}>
                Delete
              </button>
            )}
          </div>
        )}
        {!canReview && (
          <p className="muted mt-6 text-pretty text-sm">Buyers can write a review after they purchase this product.</p>
        )}
      </div>
      <div>
        {reviews.isPending && <div className="skeleton h-40 w-full" />}
        {reviews.isError && <p role="alert">{errorText(reviews.error)}</p>}
        {reviews.isSuccess && total === 0 && (
          <p className="panel p-8 text-pretty">No reviews yet. The first buyer to share an opinion will appear here.</p>
        )}
        <ul className="divide-y divide-base-300">
          {reviews.data?.items.map((review) => (
            <li key={review._id} className="flex gap-4 py-6 first:pt-0">
              <Avatar name={review.reviewer?.name ?? "Buyer"} image={review.reviewer?.image} />
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-x-3">
                  <span className="font-semibold">{review.reviewer?.name ?? "Former member"}</span>
                  <span className="text-sm font-medium text-success">Verified purchase</span>
                </p>
                <p className="mt-1 flex items-center gap-3">
                  <Stars value={review.rating} />
                  <span className="muted text-sm">{shortDate(review.createdAt)}</span>
                </p>
                <p className="mt-3 whitespace-pre-line text-pretty leading-relaxed">{review.comment}</p>
              </div>
            </li>
          ))}
        </ul>
        {reviews.data && total > 0 && <Pagination meta={reviews.data.meta} noun="reviews" onPage={setPage} />}
      </div>
      {modal === "write" && (
        <ReviewModal productId={product._id} productName={product.name} review={mine} onClose={() => setModal(null)} />
      )}
      {modal === "delete" && mine && <DeleteReviewModal review={mine} onClose={() => setModal(null)} />}
    </section>
  );
}
