"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Empty } from "@/components/ui/misc";
import { PageLoader } from "@/components/ui/page-loader";
import { api } from "@/lib/api";
import type { Order } from "@/lib/types";

/** Stripe sends people here when they leave its page. Express closes the order. */
export function PaymentCancelled({ orderNo }: { orderNo: string }) {
  const router = useRouter();
  const order = useQuery({
    queryKey: ["cancel", orderNo],
    queryFn: () => api<Order>("/payments/cancel", { method: "POST", body: { orderNo } }),
    enabled: Boolean(orderNo),
    staleTime: Infinity,
  });
  const status = order.data?.status;
  useEffect(() => {
    if (status === "failed") router.replace(`/payment/failed?order=${orderNo}`);
    if (status === "completed") router.replace("/dashboard/buyer/purchases");
  }, [status, orderNo, router]);

  if (orderNo && (order.isPending || status === "failed" || status === "completed")) {
    return <PageLoader label="Closing your order" />;
  }
  return (
    <div className="shell section">
      <h1 className="sr-only">Payment cancelled</h1>
      <Empty title="Payment cancelled" text="You left before paying, so nothing was charged. Your cart is still here if you change your mind.">
        <Link href="/cart" className="btn btn-accent">
          Back to cart
        </Link>
        <Link href="/explore" className="btn btn-outline">
          Explore Products
        </Link>
      </Empty>
    </div>
  );
}
