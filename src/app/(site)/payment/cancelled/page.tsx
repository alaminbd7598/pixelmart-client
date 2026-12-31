import type { Metadata } from "next";
import { PaymentCancelled } from "@/components/product/payment-cancelled";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Payment cancelled" };

export default async function PaymentCancelledPage({ searchParams }: PageProps<"/payment/cancelled">) {
  const { order } = await searchParams;
  await requireUser();
  return <PaymentCancelled orderNo={typeof order === "string" ? order : ""} />;
}
