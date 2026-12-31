import type { Metadata } from "next";
import { AddProduct } from "@/components/dashboard/product-form";

export const metadata: Metadata = { title: "Add Product" };

export default function Page() {
  return <AddProduct />;
}
