import type { Metadata } from "next";
import Link from "next/link";
import { Empty } from "@/components/ui/misc";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Payment failed" };

export default async function PaymentFailedPage({ searchParams }: PageProps<"/payment/failed">) {
  const { order } = await searchParams;
  await requireUser();
  return (
    <div className="shell section">
      <h1 className="sr-only">Payment failed</h1>
      <Empty
        title="Payment failed"
        text="The payment was declined, so your order was not completed. Check the card details or try another card."
      >
        <Link href="/cart" className="btn btn-accent">
          Back to cart
        </Link>
        <Link href="/dashboard/buyer/purchases" className="btn btn-outline">
          My purchases
        </Link>
      </Empty>
      {typeof order === "string" && /^PM-[A-F0-9]{8}$/.test(order) && (
        <p className="muted mt-4 text-center text-sm">Order number: {order}</p>
      )}
    </div>
  );
}
