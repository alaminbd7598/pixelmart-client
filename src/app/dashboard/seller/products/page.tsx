import type { Metadata } from "next";
import { SellerProducts } from "@/components/dashboard/seller";

export const metadata: Metadata = { title: "My Products" };

export default function Page() {
  return <SellerProducts />;
}
