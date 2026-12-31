import type { Metadata } from "next";
import { AdminOrders } from "@/components/dashboard/admin-orders";

export const metadata: Metadata = { title: "Orders" };

export default function Page() {
  return <AdminOrders />;
}
