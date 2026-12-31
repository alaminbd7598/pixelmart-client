import type { Metadata } from "next";
import { Library } from "@/components/dashboard/seller";

export const metadata: Metadata = { title: "My Library" };

export default function Page() {
  return <Library />;
}
