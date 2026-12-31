import type { Metadata } from "next";
import { SellerProfile } from "@/components/dashboard/seller";

export const metadata: Metadata = { title: "Profile" };

export default function Page() {
  return <SellerProfile />;
}
