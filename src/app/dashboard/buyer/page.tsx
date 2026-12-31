import type { Metadata } from "next";
import { BuyerOverview } from "@/components/dashboard/buyer";

export const metadata: Metadata = { title: "Buyer dashboard" };

export default function Page() {
  return <BuyerOverview />;
}
