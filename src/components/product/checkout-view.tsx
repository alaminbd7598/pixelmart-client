"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { Lock } from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";
import { ActionBar } from "@/components/layout/action-bar";
import { Empty } from "@/components/ui/misc";
import { api, errorText } from "@/lib/api";
import { money, plural } from "@/lib/format";
import type { OrderItem } from "@/lib/types";
import { useSavedList } from "@/lib/use-cart";
import { LineItem, OrderSummary } from "./order-summary";

interface Quote {
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  alreadyOwned: string[];
  unavailable: number;
}

/** One product from "Buy Now", or everything in the cart. Express works out the prices. */
export function CheckoutView({ productId, email }: { productId?: string; email: string }) {
  const cart = useSavedList("cart");
  const productIds = productId ? [productId] : cart.items.map((item) => item._id);
  const ready = Boolean(productId) || cart.query.isSuccess;
  const quote = useQuery({
    queryKey: ["quote", productIds],
    queryFn: () => api<Quote>("/orders/quote", { method: "POST", body: { productIds } }),
    enabled: ready && productIds.length > 0,
    staleTime: 0,
  });
  const pay = useMutation({
    mutationFn: () =>
      api<{ checkoutUrl: string }>("/orders/checkout", {
        method: "POST",
        body: { productIds: quote.data!.items.map((item) => item.productId) },
      }),
    onSuccess: ({ checkoutUrl }) => window.location.assign(checkoutUrl),
    onError: (error) => toast.error(errorText(error)),
  });

  const problem = quote.error ?? (productId ? null : cart.query.error);
  if (problem) {
    return (
      <Empty title="Checkout did not load" text={errorText(problem)}>
        <button type="button" className="btn btn-primary" onClick={() => (quote.error ? quote.refetch() : cart.query.refetch())}>
          Try again
        </button>
        <Link href="/explore" className="btn btn-outline">
          Explore Products
        </Link>
      </Empty>
    );
  }
  if (ready && !productIds.length) {
    return (
      <Empty title="There is nothing to check out" text="Add a product to your cart first.">
        <Link href="/explore" className="btn btn-accent">
          Explore Products
        </Link>
      </Empty>
    );
  }
  if (!quote.data) return <div className="skeleton h-80 w-full" />;
  const { items, alreadyOwned, unavailable } = quote.data;
  if (!items.length) {
    return (
      <Empty
        title={alreadyOwned.length ? "You already own this" : "This product is not available"}
        text={alreadyOwned.length ? `${alreadyOwned.join(", ")} is ready in your downloads.` : "It may have been taken off sale."}
      >
        <Link href={alreadyOwned.length ? "/dashboard/buyer/downloads" : "/explore"} className="btn btn-primary">
          {alreadyOwned.length ? "Go to my downloads" : "Explore Products"}
        </Link>
      </Empty>
    );
  }
  const busy = pay.isPending || pay.isSuccess;
  return (
    <div className="grid items-start gap-5 lg:gap-8 lg:grid-cols-[1.7fr_1fr]">
      <section className="panel p-5 sm:p-6">
        <h2 className="text-xl font-bold">{plural(items.length, "product")}</h2>
        {(alreadyOwned.length > 0 || unavailable > 0) && (
          <p className="mt-3 rounded-field bg-warning/20 px-4 py-3">
            {alreadyOwned.length > 0 && `You already own ${alreadyOwned.join(", ")}, so it is left out. `}
            {unavailable > 0 && `${plural(unavailable, "product")} no longer on sale was left out.`}
          </p>
        )}
        <ul className="mt-2 divide-y divide-base-300">
          {items.map((item) => (
            <li key={item.productId}>
              <LineItem item={item} />
            </li>
          ))}
        </ul>
      </section>
      <section className="panel p-5 sm:p-6">
        <h2 className="mb-5 text-xl font-bold">Order summary</h2>
        <OrderSummary {...quote.data} />
        <button type="button" className="btn btn-accent btn-lg mt-6 w-full max-lg:hidden" disabled={busy} onClick={() => pay.mutate()}>
          <Lock className="size-4" />
          {busy ? "Opening secure payment…" : `Pay ${money(quote.data.total)}`}
        </button>
        <p className="muted mt-4 text-pretty text-sm">
          You pay by card on Stripe&apos;s secure page as {email}.
        </p>
      </section>
      <ActionBar>
        <button type="button" className="btn btn-accent btn-lg w-full" disabled={busy} onClick={() => pay.mutate()}>
          <Lock className="size-4" />
          {busy ? "Opening secure payment…" : `Pay ${money(quote.data.total)}`}
        </button>
      </ActionBar>
    </div>
  );
}
