import type { Metadata } from "next";
import { AdminOverview } from "@/components/dashboard/admin";

export const metadata: Metadata = { title: "Admin dashboard" };

export default function Page() {
  return <AdminOverview />;
}
