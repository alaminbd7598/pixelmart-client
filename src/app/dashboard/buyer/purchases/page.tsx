import type { Metadata } from "next";
import { Purchases } from "@/components/dashboard/buyer";

export const metadata: Metadata = { title: "My Purchases" };

export default function Page() {
  return <Purchases />;
}
