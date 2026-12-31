"use client";

import { Heart, Scale } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { HoverCard } from "@/components/ui/motion";
import { Price, Rating } from "@/components/ui/misc";
import { useSession } from "@/lib/auth-client";
import { loginUrl } from "@/lib/format";
import type { ProductCardData } from "@/lib/types";
import { useCompare, useSavedList } from "@/lib/use-cart";

export function ProductCard({ product, note }: { product: ProductCardData; note?: string }) {
  const router = useRouter();
  const { data: session } = useSession();
  const wishlist = useSavedList("wishlist");
  const compare = useCompare();
  const href = `/products/${product.slug}`;
  const saved = wishlist.items.some((item) => item._id === product._id);
  const comparing = compare.ids.includes(product._id);
  const discount =
    product.discountPrice !== null
      ? Math.round((1 - product.discountPrice / product.price) * 100)
      : 0;

  return (
    <HoverCard className="h-full">
      <article className="panel flex h-full flex-col overflow-hidden">
        <div className="relative">
          <Link href={href} tabIndex={-1} aria-hidden="true" className="block aspect-[4/3] overflow-hidden bg-base-300">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={product.thumbnail} alt="" loading="lazy" className="card-image size-full object-cover" />
          </Link>
          {discount > 0 && (
            <span className="absolute left-2 top-2 rounded-md sm:left-3 sm:top-3 bg-accent px-2 py-1 text-xs font-bold text-accent-content">
              {discount}% off
            </span>
          )}
          <div className="absolute right-2 top-2 flex gap-1.5 sm:right-3 sm:top-3">
            <button
              type="button"
              aria-pressed={comparing}
              aria-label={comparing ? `Stop comparing ${product.name}` : `Compare ${product.name}`}
              onClick={() => compare.toggle(product._id)}
              className={`btn btn-circle btn-sm border-0 max-lg:size-10 max-sm:hidden ${comparing ? "btn-primary" : "bg-base-100"}`}
            >
              <Scale className="size-4" />
            </button>
            {(!session || wishlist.isBuyer) && (
              <button
                type="button"
                aria-pressed={saved}
                aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name}`}
                disabled={wishlist.change.isPending}
                onClick={() =>
                  session
                    ? wishlist.change.mutate({ id: product._id, add: !saved })
                    : router.push(loginUrl(window.location.pathname + window.location.search))
                }
                className="btn btn-circle btn-sm border-0 max-lg:size-10 bg-base-100"
              >
                <Heart className={`size-4 ${saved ? "fill-accent text-accent" : ""}`} />
              </button>
            )}
          </div>
        </div>
        <div className="flex flex-1 flex-col p-3 sm:p-5">
          <div className="muted flex items-center justify-between gap-2 text-xs sm:gap-3 sm:text-sm">
            <span className="truncate">{product.category?.name}</span>
            <span className="shrink-0 rounded-md bg-secondary px-1.5 py-0.5 text-xs font-semibold uppercase text-secondary-content">
              {product.fileType}
            </span>
          </div>
          <h3 className="mt-1.5 line-clamp-2 min-h-[2.6rem] text-base sm:mt-2 sm:min-h-[3.25rem] sm:text-lg font-semibold leading-[1.3] sm:leading-snug">
            <Link href={href} className="hover:underline">
              {product.name}
            </Link>
          </h3>
          <div className="mt-1.5 flex flex-col gap-0.5 sm:mt-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <Link href={`/creators/${product.sellerId}`} className="muted truncate text-sm hover:underline">
              by {product.sellerName}
            </Link>
            <Rating value={product.ratingAvg} count={product.ratingCount} />
          </div>
          {note && <p className="mt-3 rounded-field bg-secondary px-3 py-2 text-sm">{note}</p>}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2.5 pt-3 sm:pt-5">
            <Price price={product.price} discountPrice={product.discountPrice} />
            <Link href={href} className="btn btn-primary btn-sm max-sm:w-full">
              View Details
            </Link>
          </div>
        </div>
      </article>
    </HoverCard>
  );
}

/** Two cards side by side on a phone. With `swipe` they form one row to swipe through instead. */
export function ProductGrid({ products, swipe = false }: { products: ProductCardData[]; swipe?: boolean }) {
  return (
    <ul className={`grid gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 ${swipe ? "swipe-row" : "grid-cols-2"}`}>
      {products.map((product) => (
        <li key={product._id} className="tip-in">
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}

export function ProductGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3" role="status" aria-label="Loading products">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="panel overflow-hidden">
          <div className="skeleton aspect-[4/3] rounded-none" />
          <div className="space-y-3 p-3 sm:p-5">
            <div className="skeleton h-4 w-1/2" />
            <div className="skeleton h-6 w-5/6" />
            <div className="skeleton h-4 w-2/3" />
            <div className="skeleton h-9 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
