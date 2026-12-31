import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ProductGrid } from "@/components/product/product-card";
import { Avatar, Empty, Rating } from "@/components/ui/misc";
import { Pagination } from "@/components/ui/pagination";
import { plural, shortDate } from "@/lib/format";
import { serverApi } from "@/lib/server-api";
import type { Creator, Paged, ProductCardData } from "@/lib/types";

const load = cache((id: string, page: string) =>
  serverApi<{ creator: Creator; products: Paged<ProductCardData> }>(
    `/creators/${encodeURIComponent(id)}?page=${encodeURIComponent(page)}`,
  ),
);

export async function generateMetadata({ params }: PageProps<"/creators/[id]">): Promise<Metadata> {
  const data = await load((await params).id, "1").catch(() => null);
  return { title: data?.creator.name ?? "Creator" };
}

export default async function CreatorPage({ params, searchParams }: PageProps<"/creators/[id]">) {
  const { id } = await params;
  const { page } = await searchParams;
  const data = await load(id, typeof page === "string" ? page : "1");
  if (!data) notFound();
  const { creator, products } = data;
  return (
    <>
      <div className="border-b border-base-300 bg-secondary">
        <div className="shell flex flex-col gap-6 py-12 sm:flex-row sm:items-center">
          <Avatar name={creator.name} image={creator.image} className="size-28 text-3xl" />
          <div className="max-w-2xl">
            <h1 className="heading">{creator.name}</h1>
            {creator.bio && <p className="mt-3 text-pretty leading-relaxed">{creator.bio}</p>}
            <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
              <span>{plural(creator.productCount, "product")}</span>
              <span>{plural(creator.totalSales, "sale")}</span>
              <Rating value={creator.ratingAvg} count={creator.ratingCount} />
              <span>Joined {shortDate(creator.createdAt)}</span>
              {creator.website && /^https?:\/\//.test(creator.website) && (
                <a href={creator.website} target="_blank" rel="noreferrer nofollow" className="underline">
                  Website
                </a>
              )}
            </p>
          </div>
        </div>
      </div>
      <div className="shell section">
        <h2 className="heading mb-8">Products by {creator.name}</h2>
        {products.items.length ? (
          <>
            <ProductGrid products={products.items} />
            <Pagination meta={products.meta} noun="products" href={(target) => `/creators/${id}?page=${target}`} />
          </>
        ) : (
          <Empty title="No products yet" text="This creator has not published anything yet." />
        )}
      </div>
    </>
  );
}
