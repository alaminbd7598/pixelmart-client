import type { Metadata } from "next";
import { CompareTable } from "@/components/product/compare-table";

export const metadata: Metadata = { title: "Compare products" };

export default function ComparePage() {
  return (
    <div className="shell section">
      <h1 className="heading mb-8">Compare products</h1>
      <CompareTable />
    </div>
  );
}
