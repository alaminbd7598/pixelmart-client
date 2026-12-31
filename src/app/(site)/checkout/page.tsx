import type { Metadata } from "next";
import { CheckoutView } from "@/components/product/checkout-view";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage({ searchParams }: PageProps<"/checkout">) {
  const { product } = await searchParams;
  const user = await requireUser("buyer");
  return (
    <div className="shell section">
      <h1 className="heading mb-8">Checkout</h1>
      <CheckoutView productId={typeof product === "string" ? product : undefined} email={user.email} />
    </div>
  );
}
