import type { Metadata } from "next";
import { PaymentResult } from "@/components/product/payment-result";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Payment result" };

export default async function PaymentSuccessPage({ searchParams }: PageProps<"/payment/success">) {
  const { session_id: sessionId } = await searchParams;
  await requireUser();
  return <PaymentResult sessionId={typeof sessionId === "string" ? sessionId : ""} />;
}
