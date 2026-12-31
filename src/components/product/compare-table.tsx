"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Empty, Price, Rating } from "@/components/ui/misc";
import { api, errorText } from "@/lib/api";
import { fileSize, shortDate } from "@/lib/format";
import type { ProductCardData } from "@/lib/types";
import { useCompare } from "@/lib/use-cart";

const rows: { label: string; value: (product: ProductCardData) => React.ReactNode }[] = [
  { label: "Price", value: (p) => <Price price={p.price} discountPrice={p.discountPrice} /> },
  { label: "Category", value: (p) => p.category?.name },
  { label: "File type", value: (p) => p.fileType.toUpperCase() },
  { label: "File size", value: (p) => fileSize(p.fileSize) },
  { label: "Rating", value: (p) => <Rating value={p.ratingAvg} count={p.ratingCount} /> },
  { label: "Sales", value: (p) => p.totalSales },
  { label: "Creator", value: (p) => p.sellerName },
  { label: "Last updated", value: (p) => shortDate(p.updatedAt) },
  { label: "Good for", value: (p) => p.shortDescription },
];

export function CompareTable() {
  const compare = useCompare();
  const products = useQuery({
    queryKey: ["compare", compare.ids],
    queryFn: () =>
      api<ProductCardData[]>(`/products/by-ids?ids=${compare.ids.join(",")}`, { open: true }),
    enabled: compare.ids.length > 0,
  });
  if (!compare.ids.length || products.data?.length === 0) {
    return (
      <Empty title="Nothing to compare yet" text="Use the scale button on up to three products to see them side by side.">
        <Link href="/explore" className="btn btn-primary">
          Explore Products
        </Link>
      </Empty>
    );
  }
  if (products.isError) return <p role="alert">{errorText(products.error)}</p>;
  if (!products.data) return <div className="skeleton h-96 w-full" />;
  return (
    <>
      <div className="panel overflow-x-auto">
        <table className="table min-w-[34rem] table-fixed sm:min-w-[44rem]">
          <thead>
            <tr className="align-top">
              <th scope="col" className="sticky left-0 z-10 w-24 bg-base-100 sm:w-32">
                <span className="sr-only">Detail</span>
              </th>
              {products.data.map((product) => (
                <th key={product._id} scope="col" className="whitespace-normal">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={product.thumbnail} alt="" className="aspect-[4/3] w-full max-w-72 rounded-field object-cover" />
                  <span className="mt-3 block text-base font-semibold text-base-content">{product.name}</span>
                  <span className="mt-3 flex flex-wrap gap-2">
                    <Link href={`/products/${product.slug}`} className="btn btn-primary btn-sm">
                      View Details
                    </Link>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => compare.toggle(product._id)}>
                      Remove
                    </button>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="text-base">
            {rows.map((row) => (
              <tr key={row.label} className="align-top">
                <th scope="row" className="sticky left-0 z-10 bg-base-100 font-semibold max-sm:text-sm">
                  {row.label}
                </th>
                {products.data.map((product) => (
                  <td key={product._id}>{row.value(product)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" className="btn btn-ghost mt-4" onClick={compare.clear}>
        Clear comparison
      </button>
    </>
  );
}
