import type { Metadata } from "next";
import { CartView } from "@/components/product/cart-view";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Cart" };

export default async function CartPage() {
  await requireUser("buyer");
  return (
    <div className="shell section">
      <h1 className="heading mb-8">Your cart</h1>
      <CartView />
    </div>
  );
}
