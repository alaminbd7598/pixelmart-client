import type { Metadata } from "next";
import { SellerReviews } from "@/components/dashboard/seller";

export const metadata: Metadata = { title: "Reviews" };

export default function Page() {
  return <SellerReviews />;
}
