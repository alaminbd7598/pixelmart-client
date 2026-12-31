import type { Metadata } from "next";
import { EditProduct } from "@/components/dashboard/product-form";

export const metadata: Metadata = { title: "Edit Product" };

export default async function Page({ params }: PageProps<"/dashboard/seller/products/[id]/edit">) {
  return <EditProduct id={(await params).id} />;
}
