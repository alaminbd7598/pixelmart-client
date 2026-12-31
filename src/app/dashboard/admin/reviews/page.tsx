import type { Metadata } from "next";
import { AdminReviews } from "@/components/dashboard/admin";

export const metadata: Metadata = { title: "Reviews" };

export default function Page() {
  return <AdminReviews />;
}
