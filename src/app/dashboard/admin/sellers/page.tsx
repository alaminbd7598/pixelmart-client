import type { Metadata } from "next";
import { AdminSellers } from "@/components/dashboard/admin";

export const metadata: Metadata = { title: "Seller Applications" };

export default function Page() {
  return <AdminSellers />;
}
