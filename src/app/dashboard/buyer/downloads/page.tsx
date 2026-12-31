import type { Metadata } from "next";
import { Downloads } from "@/components/dashboard/buyer";

export const metadata: Metadata = { title: "Downloads" };

export default function Page() {
  return <Downloads />;
}
