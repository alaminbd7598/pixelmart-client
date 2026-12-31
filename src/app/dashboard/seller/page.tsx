import type { Metadata } from "next";
import { SellerOverview } from "@/components/dashboard/seller";

export const metadata: Metadata = { title: "Seller dashboard" };

export default function Page() {
  return <SellerOverview />;
}
