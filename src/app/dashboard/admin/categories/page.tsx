import type { Metadata } from "next";
import { AdminCategories } from "@/components/dashboard/admin";

export const metadata: Metadata = { title: "Categories" };

export default function Page() {
  return <AdminCategories />;
}
