import { ProductGridSkeleton } from "@/components/product/product-card";

export default function Loading() {
  return (
    <div className="shell section">
      <div className="skeleton h-10 w-72" />
      <div className="skeleton mt-8 h-14 w-full" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[16rem_1fr]">
        <div className="skeleton hidden h-96 lg:block" />
        <ProductGridSkeleton count={6} />
      </div>
    </div>
  );
}
