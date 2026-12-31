"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { DownloadButton } from "./download-button";
import { LineItem, OrderSummary } from "./order-summary";
import { Empty } from "@/components/ui/misc";
import { PageLoader } from "@/components/ui/page-loader";
import { api, errorText } from "@/lib/api";
import type { Order } from "@/lib/types";

/** Success is shown only after Express has checked the payment with Stripe. */
export function PaymentResult({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const client = useQueryClient();
  const order = useQuery({
    queryKey: ["verify", sessionId],
    queryFn: () => api<Order>("/payments/verify", { method: "POST", body: { sessionId } }),
    enabled: Boolean(sessionId),
    refetchInterval: (query) =>
      query.state.data?.status === "pending" && query.state.dataUpdateCount < 10 ? 3000 : false,
  });
  const status = order.data?.status;
  const orderNo = order.data?.orderNo;

  useEffect(() => {
    if (status === "completed") {
      void client.invalidateQueries({ queryKey: ["cart"] });
      void client.invalidateQueries({ queryKey: ["owns"] });
      void client.invalidateQueries({ queryKey: ["stats"] });
    }
    if (status === "failed") router.replace(`/payment/failed?order=${orderNo}`);
    if (status === "cancelled") router.replace(`/payment/cancelled?order=${orderNo}`);
  }, [status, orderNo, client, router]);

  if (!sessionId || order.isError) {
    return (
      <div className="shell section">
        <Empty
          title="We could not confirm this payment"
          text={order.isError ? errorText(order.error) : "This page needs a payment link from Stripe."}
        >
          {sessionId && (
            <button type="button" className="btn btn-accent" onClick={() => order.refetch()}>
              Check again
            </button>
          )}
          <Link href="/dashboard/buyer/purchases" className="btn btn-outline">
            My purchases
          </Link>
        </Empty>
      </div>
    );
  }
  if (status === "pending" && !order.isFetching && !order.isRefetching && order.dataUpdatedAt) {
    return <PageLoader label="Your bank is still confirming the payment. This page updates by itself" />;
  }
  if (!order.data || status !== "completed") return <PageLoader label="Checking your payment with Stripe" />;

  return (
    <div className="shell section">
      <div className="mx-auto max-w-2xl">
        <CircleCheck className="size-14 text-success" aria-hidden="true" />
        <h1 className="heading mt-4">Payment successful</h1>
        <p className="muted mt-2 text-lg">
          Order {order.data.orderNo} is complete and your files are ready.
        </p>
        <div className="panel mt-8 p-6">
          <ul className="divide-y divide-base-300">
            {order.data.items.map((item) => (
              <li key={item.productId}>
                <LineItem item={item}>
                  <div className="mt-2">
                    <DownloadButton productId={item.productId} className="btn btn-primary btn-sm" />
                  </div>
                </LineItem>
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-base-300 pt-5">
            <OrderSummary {...order.data} />
          </div>
          <p className="muted mt-5 break-all text-sm">Transaction ID: {order.data.payment.transactionId}</p>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/dashboard/buyer/purchases" className="btn btn-outline">
            My purchases
          </Link>
          <Link href="/explore" className="btn btn-ghost">
            Keep exploring
          </Link>
        </div>
      </div>
    </div>
  );
}
