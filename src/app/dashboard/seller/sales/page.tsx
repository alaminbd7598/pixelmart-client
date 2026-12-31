import type { Metadata } from "next";
import { Sales } from "@/components/dashboard/seller";

export const metadata: Metadata = { title: "Sales" };

export default function Page() {
  return <Sales />;
}
