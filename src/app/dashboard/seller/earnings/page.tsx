import type { Metadata } from "next";
import { Earnings } from "@/components/dashboard/seller";

export const metadata: Metadata = { title: "Earnings" };

export default function Page() {
  return <Earnings />;
}
