"use client";

import Link from "next/link";
import { ActionBar } from "@/components/layout/action-bar";
import { Empty } from "@/components/ui/misc";
import { errorText } from "@/lib/api";
import { money } from "@/lib/format";
import { useSavedList } from "@/lib/use-cart";
import { LineItem, OrderSummary } from "./order-summary";

export function CartView() {
  const { items, query, change } = useSavedList("cart");
  if (query.isPending) return <div className="skeleton h-72 w-full" />;
  if (query.isError) {
    return (
      <Empty title="Your cart did not load" text={errorText(query.error)}>
        <button type="button" className="btn btn-primary" onClick={() => query.refetch()}>
          Try again
        </button>
      </Empty>
    );
  }
  if (!items.length) {
    return (
      <Empty title="Your cart is empty" text="Products you add will wait here until you are ready to pay.">
        <Link href="/explore" className="btn btn-accent">
          Explore Products
        </Link>
      </Empty>
    );
  }
  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  const total = items.reduce((sum, item) => sum + item.effectivePrice, 0);
  return (
    <div className="grid items-start gap-5 lg:gap-8 lg:grid-cols-[1.7fr_1fr]">
      <ul className="panel divide-y divide-base-300 px-5">
        {items.map((item) => (
          <li key={item._id}>
            <LineItem item={{ ...item, price: item.effectivePrice, regularPrice: item.price }}>
              <button
                type="button"
                className="-mb-2 py-2 text-sm font-medium text-error underline underline-offset-2"
                aria-label={`Remove ${item.name}`}
                disabled={change.isPending}
                onClick={() => change.mutate({ id: item._id, add: false })}
              >
                Remove
              </button>
            </LineItem>
          </li>
        ))}
      </ul>
      <div className="panel p-6">
        <h2 className="mb-5 text-xl font-bold">Order summary</h2>
        <OrderSummary subtotal={subtotal} discount={subtotal - total} total={total} />
        <Link href="/checkout" className="btn btn-accent btn-lg mt-6 w-full max-lg:hidden">
          Go to checkout
        </Link>
      </div>
      <ActionBar aboveTabs>
        <span className="mr-auto leading-tight">
          <span className="muted block text-xs">Total</span>
          <span className="font-display text-lg font-bold tabular-nums">{money(total)}</span>
        </span>
        <Link href="/checkout" className="btn btn-accent">
          Go to checkout
        </Link>
      </ActionBar>
    </div>
  );
}
