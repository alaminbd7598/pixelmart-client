import type { Metadata } from "next";
import Link from "next/link";
import { ExploreFilters, type ExploreQuery } from "@/components/product/explore-filters";
import { ProductGrid } from "@/components/product/product-card";
import { Empty } from "@/components/ui/misc";
import { Pagination } from "@/components/ui/pagination";
import { plural } from "@/lib/format";
import { toQuery } from "@/lib/query";
import { optional, serverApi } from "@/lib/server-api";
import type { Category, Paged, ProductCardData } from "@/lib/types";

export const metadata: Metadata = {
  title: "Explore Products",
  description: "Search and filter approved digital products by category, price, rating and file type.",
};

const keys = ["search", "category", "minPrice", "maxPrice", "rating", "fileType", "sort"] as const;

export default async function ExplorePage({ searchParams }: PageProps<"/explore">) {
  const params = await searchParams;
  const query: ExploreQuery = {};
  for (const key of keys) {
    const value = params[key];
    if (typeof value === "string" && value) query[key] = value;
  }
  const page = typeof params.page === "string" ? params.page : "1";

  const [result, categories, facets] = await Promise.all([
    serverApi<Paged<ProductCardData>>(`/products${toQuery({ ...query, page, limit: 9 })}`),
    optional<Category[]>("/categories", []),
    optional("/products/facets", { fileTypes: [] as string[] }),
  ]);
  const { items = [], meta = { total: 0, page: 1, totalPages: 1, pageSize: 9 } } = result ?? {};

  return (
    <div className="shell pb-12 pt-6 lg:py-20">
      <h1 className="heading">Explore Products</h1>
      <p className="muted mb-4 mt-1 lg:mb-6 lg:mt-2" aria-live="polite">
        {query.search
          ? `${plural(meta.total, "result")} for “${query.search}”`
          : `${plural(meta.total, "product")} checked and approved by our team`}
      </p>
      <ExploreFilters query={query} categories={categories} fileTypes={facets.fileTypes}>
        {items.length ? (
          <>
            <ProductGrid products={items} />
            <Pagination
              meta={meta}
              noun="products"
              href={(target) => `/explore${toQuery({ ...query, page: target > 1 ? target : "" })}`}
            />
          </>
        ) : meta.total > 0 ? (
          <Empty title="This page is empty" text="There are fewer pages than that for this search.">
            <Link href={`/explore${toQuery({ ...query })}`} className="btn btn-primary">
              Go to page 1
            </Link>
          </Empty>
        ) : (
          <Empty
            title="No products match"
            text="Try a shorter keyword, a wider price range, or clear the filters to see everything."
          >
            <Link href="/explore" className="btn btn-primary">
              Show all products
            </Link>
            <Link href="/#ai-finder" className="btn btn-outline">
              Ask the AI finder
            </Link>
          </Empty>
        )}
      </ExploreFilters>
    </div>
  );
}
