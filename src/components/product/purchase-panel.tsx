"use client";

import { useQuery } from "@tanstack/react-query";
import { Heart, Scale, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { loginUrl } from "@/lib/format";
import type { ProductDetail, Review } from "@/lib/types";
import { useCompare, useSavedList } from "@/lib/use-cart";
import { ActionBar } from "@/components/layout/action-bar";
import { Price } from "@/components/ui/misc";
import { DownloadButton } from "./download-button";

export const useOwnership = (productId: string) => {
  const { data: session } = useSession();
  return useQuery({
    queryKey: ["owns", productId, session?.user.id],
    queryFn: () => api<{ owned: boolean; review: Review | null }>(`/orders/owns/${productId}`),
    enabled: Boolean(session),
  });
};

export function PurchasePanel({ product }: { product: ProductDetail }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const cart = useSavedList("cart");
  const wishlist = useSavedList("wishlist");
  const compare = useCompare();
  const ownership = useOwnership(product._id);
  const inCart = cart.items.some((item) => item._id === product._id);
  const saved = wishlist.items.some((item) => item._id === product._id);
  const comparing = compare.ids.includes(product._id);
  const checkout = `/checkout?product=${product._id}`;
  const page = `/products/${product.slug}`;

  if (ownership.data?.owned) {
    return (
      <div className="space-y-3">
        <p className="font-semibold text-success">You own this product.</p>
        <DownloadButton productId={product._id} className="btn btn-primary btn-lg w-full" />
        <p className="muted text-sm">
          Version {product.version}. You can download it again at any time from your dashboard.
        </p>
      </div>
    );
  }

  const buyNow = () => router.push(session ? checkout : loginUrl(checkout));
  const addToCart = () =>
    session ? cart.change.mutate({ id: product._id, add: true }) : router.push(loginUrl(page));
  const staff = session && session.user.role !== "buyer";
  return (
    <div className="space-y-3">
      {staff ? (
        <p className="rounded-field bg-secondary px-4 py-3">
          {session.user.id === product.sellerId
            ? "This is your own product."
            : `You are signed in as ${session.user.role === "admin" ? "an Admin" : "a Seller"}. Use a Buyer account to purchase.`}
        </p>
      ) : (
        <>
          <button
            type="button"
            className="btn btn-accent btn-lg w-full max-lg:hidden"
            disabled={isPending}
            onClick={buyNow}
          >
            Buy Now
          </button>
          {inCart ? (
            <Link href="/cart" className="btn btn-outline btn-primary btn-lg w-full max-lg:hidden">
              <ShoppingBag className="size-5" /> View cart
            </Link>
          ) : (
            <button
              type="button"
              className="btn btn-outline btn-primary btn-lg w-full max-lg:hidden"
              disabled={isPending || cart.change.isPending}
              onClick={addToCart}
            >
              <ShoppingBag className="size-5" /> Add to Cart
            </button>
          )}
          <ActionBar>
            <span className="mr-auto min-w-0 leading-tight">
              <Price price={product.price} discountPrice={product.discountPrice} />
            </span>
            {inCart ? (
              <Link href="/cart" className="btn btn-outline btn-primary">
                <ShoppingBag className="size-5" /> Cart
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn-outline btn-primary"
                aria-label="Add to Cart"
                disabled={isPending || cart.change.isPending}
                onClick={addToCart}
              >
                <ShoppingBag className="size-5" /> Add
              </button>
            )}
            <button type="button" className="btn btn-accent" disabled={isPending} onClick={buyNow}>
              Buy Now
            </button>
          </ActionBar>
        </>
      )}
      <div className="flex gap-2">
        {!staff && (
          <button
            type="button"
            aria-pressed={saved}
            className="btn btn-ghost flex-1"
            disabled={wishlist.change.isPending}
            onClick={() =>
              session
                ? wishlist.change.mutate({ id: product._id, add: !saved })
                : router.push(loginUrl(page))
            }
          >
            <Heart className={`size-4 ${saved ? "fill-accent text-accent" : ""}`} />
            {saved ? "Saved" : "Wishlist"}
          </button>
        )}
        <button type="button" aria-pressed={comparing} className="btn btn-ghost flex-1" onClick={() => compare.toggle(product._id)}>
          <Scale className={`size-4 ${comparing ? "text-accent" : ""}`} />
          {comparing ? "Comparing" : "Compare"}
        </button>
      </div>
    </div>
  );
}
