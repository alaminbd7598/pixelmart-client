"use client";

import { useQuery } from "@tanstack/react-query";
import { StatusBadge } from "@/components/ui/misc";
import { api } from "@/lib/api";
import { fileSize, money, shortDate } from "@/lib/format";
import type { ProductDetail } from "@/lib/types";
import { Details, LoadError } from "./parts";

export function ProductInfo({ path }: { path: string }) {
  const query = useQuery({ queryKey: ["product-info", path], queryFn: () => api<ProductDetail>(path), staleTime: 0 });
  if (query.isError) return <LoadError error={query.error} retry={() => query.refetch()} />;
  if (!query.data) return <div className="skeleton h-80 w-full" />;
  const product = query.data;
  return (
    <>
      <ul className="mb-5 grid grid-cols-3 gap-3">
        {[...new Set([product.thumbnail, ...product.previews])].map((image) => (
          <li key={image}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt="" className="aspect-[4/3] w-full rounded-field object-cover" />
          </li>
        ))}
      </ul>
      <Details
        rows={[
          ["Name", product.name],
          ["Status", <StatusBadge key="status" status={product.status} />],
          ...(product.rejectionReason ? ([["Rejection reason", product.rejectionReason]] as [string, string][]) : []),
          ["Seller", product.sellerName],
          ["Category", product.category?.name],
          ["Price", product.discountPrice !== null ? `${money(product.discountPrice)} (regular ${money(product.price)})` : money(product.price)],
          ["File", `${product.fileName} (${fileSize(product.fileSize)})`],
          ["Version", product.version],
          ["Tags", product.tags.join(", ")],
          ["Submitted", shortDate(product.submittedAt)],
          ["Short description", product.shortDescription],
          ["Full description", <span key="description" className="whitespace-pre-line font-normal">{product.description}</span>],
        ]}
      />
    </>
  );
}
