"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ConfirmModal, Modal } from "@/components/ui/modal";
import { api, errorText } from "@/lib/api";
import type { Review } from "@/lib/types";

function useRefreshReviews() {
  const client = useQueryClient();
  const router = useRouter();
  return () => {
    for (const key of ["owns", "reviews", "my-reviews", "stats"]) {
      void client.invalidateQueries({ queryKey: [key] });
    }
    router.refresh(); // the rating on a product page is rendered on the server
  };
}

/** Creates a review, or edits the given one. */
export function ReviewModal({
  productId,
  productName,
  review,
  onClose,
}: {
  productId: string;
  productName: string;
  review?: Review | null;
  onClose: () => void;
}) {
  const refresh = useRefreshReviews();
  const [rating, setRating] = useState(review?.rating ?? 0);
  const save = useMutation({
    mutationFn: (comment: string) =>
      review
        ? api(`/reviews/${review._id}`, { method: "PATCH", body: { rating, comment } })
        : api("/reviews", { method: "POST", body: { productId, rating, comment } }),
    onSuccess: () => {
      toast.success(review ? "Your review is updated" : "Thank you for your review");
      refresh();
      onClose();
    },
    onError: (error) => toast.error(errorText(error)),
  });
  return (
    <Modal title={review ? "Edit your review" : "Write a review"} onClose={onClose}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!rating) return void toast.error("Choose a rating from 1 to 5 stars");
          save.mutate(String(new FormData(event.currentTarget).get("comment")).trim());
        }}
      >
        <p className="font-semibold">{productName}</p>
        <fieldset className="mt-4">
          <legend className="mb-1.5 font-medium">Rating</legend>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((value) => (
              <label key={value} className="cursor-pointer rounded has-focus-visible:outline-2 has-focus-visible:outline-accent">
                <input type="radio" name="rating" value={value} checked={rating === value} onChange={() => setRating(value)} className="sr-only" />
                <Star className={`size-8 ${value <= rating ? "fill-warning text-warning" : "text-[#a39c8b]"}`} />
                <span className="sr-only">{value} stars</span>
              </label>
            ))}
          </div>
        </fieldset>
        <label className="mt-4 block">
          <span className="mb-1.5 block font-medium">Your experience</span>
          <textarea name="comment" defaultValue={review?.comment} required minLength={10} maxLength={800} rows={4} className="textarea" placeholder="What did you use it for, and how well did it work?" />
        </label>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="btn btn-accent" disabled={save.isPending}>
            {save.isPending ? "Saving…" : "Save review"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function DeleteReviewModal({ review, onClose }: { review: Review; onClose: () => void }) {
  const refresh = useRefreshReviews();
  const remove = useMutation({
    mutationFn: () => api(`/reviews/${review._id}`, { method: "DELETE" }),
    onSuccess: () => {
      toast.success("Your review is deleted");
      refresh();
      onClose();
    },
    onError: (error) => toast.error(errorText(error)),
  });
  return (
    <ConfirmModal
      title="Delete your review?"
      text="Your rating will no longer count for this product. You can write a new review later."
      action="Delete review"
      busy={remove.isPending}
      onConfirm={() => remove.mutate()}
      onClose={onClose}
    />
  );
}
