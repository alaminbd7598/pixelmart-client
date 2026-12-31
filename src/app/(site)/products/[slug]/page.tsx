import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Gallery } from "@/components/product/gallery";
import { ProductGrid } from "@/components/product/product-card";
import { PurchasePanel } from "@/components/product/purchase-panel";
import { ProductReviews } from "@/components/product/reviews";
import { Avatar, Price, Rating, SectionHead } from "@/components/ui/misc";
import { fileSize, plural, shortDate } from "@/lib/format";
import { serverApi } from "@/lib/server-api";
import type { ProductCardData, ProductDetail } from "@/lib/types";

const load = cache((slug: string) =>
  serverApi<{ product: ProductDetail; related: ProductCardData[] }>(
    `/products/${encodeURIComponent(slug)}`,
  ),
);

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const data = await load((await params).slug).catch(() => null);
  return data
    ? { title: data.product.name, description: data.product.shortDescription }
    : { title: "Product" };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const data = await load((await params).slug);
  if (!data) notFound();
  const { product, related } = data;
  const sellerName = product.seller?.storeName || product.seller?.name || product.sellerName;
  const facts = [
    ["File type", product.fileType.toUpperCase()],
    ["File size", fileSize(product.fileSize)],
    ["Version", product.version],
    ["Last updated", shortDate(product.updatedAt)],
    ["Sales", plural(product.totalSales, "sale")],
  ];

  return (
    <div className="shell pb-10 lg:py-12">
      <nav aria-label="Breadcrumb" className="muted mb-6 text-sm max-lg:hidden">
        <Link href="/explore" className="hover:underline">
          Explore Products
        </Link>{" "}
        /{" "}
        <Link href={`/explore?category=${product.category?.slug}`} className="hover:underline">
          {product.category?.name}
        </Link>
      </nav>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr] lg:gap-10">
        <div className="min-w-0">
          <Gallery images={[...new Set([product.thumbnail, ...product.previews])]} name={product.name} />
        </div>
        <div>
          <div className="lg:sticky lg:top-24">
            <h1 className="heading">{product.name}</h1>
            <p className="mt-2 text-pretty lg:mt-3 lg:text-lg leading-relaxed">{product.shortDescription}</p>
            <div className="mt-4">
              <Rating value={product.ratingAvg} count={product.ratingCount} />
            </div>
            <Link href={`/creators/${product.sellerId}`} className="mt-5 inline-flex items-center gap-3 hover:underline">
              <Avatar name={sellerName} image={product.seller?.image} />
              <span>
                <span className="muted block text-sm">Made by</span>
                <span className="font-semibold">{sellerName}</span>
              </span>
            </Link>
            <div className="panel mt-6 p-5">
              <Price price={product.price} discountPrice={product.discountPrice} large />
              <p className="muted mb-5 mt-1 text-sm">One payment. No subscription.</p>
              <PurchasePanel product={product} />
            </div>
            <dl className="mt-6 divide-y divide-base-300">
              {facts.map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 py-2.5">
                  <dt className="muted">{label}</dt>
                  <dd className="font-medium">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      <section className="mt-10 max-w-3xl lg:mt-14">
        <h2 className="heading">About this product</h2>
        <p className="mt-5 whitespace-pre-line text-pretty leading-relaxed">{product.description}</p>
        {product.releaseNote && (
          <p className="mt-6 rounded-box bg-secondary p-5">
            <span className="font-semibold">New in version {product.version}: </span>
            {product.releaseNote}
          </p>
        )}
        <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tags">
          {product.tags.map((tag) => (
            <li key={tag}>
              <Link href={`/explore?search=${encodeURIComponent(tag)}`} className="btn btn-sm border-base-300 bg-base-100">
                {tag}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-10 border-t border-base-300 pt-8 lg:mt-14 lg:pt-12">
        <ProductReviews product={product} />
      </div>

      {related.length > 0 && (
        <section className="mt-10 border-t border-base-300 pt-8 lg:mt-14 lg:pt-12">
          <SectionHead title={`More in ${product.category?.name}`} />
          <ProductGrid products={related} swipe />
        </section>
      )}
    </div>
  );
}
