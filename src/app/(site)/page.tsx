import { Download, FileSearch, ShieldCheck, Wallet } from "lucide-react";
import Link from "next/link";
import { AiFinder } from "@/components/home/ai-finder";
import { ArtGroup } from "@/components/home/asset-art";
import { Hero } from "@/components/home/hero";
import { ProductGrid } from "@/components/product/product-card";
import { Avatar, SectionHead, Stars } from "@/components/ui/misc";
import { HoverCard, Reveal } from "@/components/ui/motion";
import { money, plural } from "@/lib/format";
import { optional } from "@/lib/server-api";
import type { Creator, ProductCardData, Review } from "@/lib/types";

const reasons = [
  {
    icon: ShieldCheck,
    title: "Secure purchases",
    text: "Card payments run on Stripe, and our server confirms every payment before an order counts as paid.",
  },
  {
    icon: Download,
    title: "Instant downloads",
    text: "Your files unlock as soon as the payment is confirmed. Download them again whenever you need to.",
  },
  {
    icon: Wallet,
    title: "Tools for creators",
    text: "Sellers keep 90% of every sale and see their sales, earnings and reviews in one dashboard.",
  },
  {
    icon: FileSearch,
    title: "Clear product details",
    text: "File type, size, version, last update and reviews from real buyers are shown before you pay.",
  },
];

const steps = [
  { title: "Find it", text: "Search by keyword, filter by price or file type, or describe your project to the AI finder." },
  { title: "Buy it", text: "Check the preview and reviews, then pay once by card. There is no subscription." },
  { title: "Use it", text: "Download the file from your dashboard and come back for updates from the seller." },
];

export default async function HomePage() {
  const [stats, featured, trending, recent, creators, reviews] = await Promise.all([
    optional("/stats/public", { products: 0, creators: 0, downloadsSold: 0 }),
    optional<ProductCardData[]>("/products/featured", []),
    optional<ProductCardData[]>("/products/trending", []),
    optional<ProductCardData[]>("/products/recent", []),
    optional<Creator[]>("/creators/featured", []),
    optional<Review[]>("/reviews/highlights", []),
  ]);

  return (
    <>
      <Hero stats={stats} />

      {featured.length > 0 && (
        <section className="section">
          <Reveal className="shell">
            <SectionHead
              title="Featured products"
              text="The best rated products in the shop right now."
              link={{ href: "/explore", label: "See all products" }}
            />
            <ProductGrid products={featured} swipe />
          </Reveal>
        </section>
      )}

      <section id="ai-finder" className="section border-y border-base-300 bg-base-100">
        <Reveal className="shell">
          <SectionHead
            title="Describe it, and AI will find it"
            text="Tell the finder what you are making. It reads our live catalogue and explains why each product fits."
          />
          <AiFinder />
        </Reveal>
      </section>

      {trending.length > 0 && (
        <section className="section">
          <Reveal className="shell">
            <SectionHead
              title="Trending this season"
              text="Ranked by the number of paid orders."
              link={{ href: "/explore?sort=popular", label: "See best sellers" }}
            />
            <ol className="grid gap-4 lg:grid-cols-2">
              {trending.map((product, index) => (
                <li key={product._id} className="tip-in">
                  <HoverCard>
                    <Link href={`/products/${product.slug}`} className="panel flex items-center gap-4 p-4 sm:gap-6">
                      <span className="w-8 text-center font-display text-4xl font-bold text-primary/40" aria-hidden="true">
                        {index + 1}
                      </span>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={product.thumbnail} alt="" loading="lazy" className="aspect-[4/3] w-24 rounded-field object-cover sm:w-32" />
                      <span className="min-w-0 flex-1">
                        <span className="line-clamp-2 font-display text-lg font-semibold leading-snug">
                          {product.name}
                        </span>
                        <span className="muted mt-1 block text-sm">
                          {plural(product.totalSales, "sale")} by {product.sellerName}
                        </span>
                        <span className="mt-1 block font-bold tabular-nums">{money(product.effectivePrice)}</span>
                      </span>
                    </Link>
                  </HoverCard>
                </li>
              ))}
            </ol>
          </Reveal>
        </section>
      )}

      {creators.length > 0 && (
        <section className="section border-y border-base-300 bg-secondary">
          <Reveal className="shell">
            <SectionHead title="Featured creators" text="Meet the people behind the most popular files." />
            <ul className="swipe-row grid gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
              {creators.map((creator) => (
                <li key={creator._id} className="tip-in">
                  <HoverCard className="h-full">
                    <Link href={`/creators/${creator._id}`} className="panel flex h-full flex-col items-center p-4 sm:p-6 text-center">
                      <Avatar name={creator.name} image={creator.image} className="size-20 text-xl" />
                      <span className="mt-4 font-display text-lg font-semibold">{creator.name}</span>
                      <span className="muted mt-1 text-sm">{plural(creator.productCount, "published product")}</span>
                    </Link>
                  </HoverCard>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>
      )}

      <section className="section">
        <Reveal className="shell grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="heading">Why choose PixelMart</h2>
            <p className="muted mt-3 text-pretty leading-relaxed">
              Buying a file should be as easy as saving one. These four things make that work.
            </p>
          </div>
          <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {reasons.map(({ icon: Icon, title, text }) => (
              <div key={title}>
                <dt className="flex items-center gap-3 font-display text-lg font-semibold">
                  <span className="icon-block" aria-hidden="true">
                    <Icon className="size-5" />
                  </span>
                  {title}
                </dt>
                <dd className="muted mt-3 text-pretty leading-relaxed">{text}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      {reviews.length > 0 && (
        <section className="section border-y border-base-300 bg-base-100">
          <Reveal className="shell">
            <SectionHead title="What buyers say" text="Only people who bought a product can review it." />
            <ul className={`swipe-row swipe-wide grid gap-3 sm:grid-cols-2 sm:gap-6 ${reviews.length % 3 === 1 ? "" : "lg:grid-cols-3"}`}>
              {reviews.map((review) => (
                <li key={review._id} className="tip-in flex">
                  <figure className="flex w-full flex-col rounded-box border border-base-300 bg-base-200 p-6">
                    <Stars value={review.rating} />
                    <blockquote className="mt-4 line-clamp-5 text-pretty leading-relaxed">{review.comment}</blockquote>
                    <figcaption className="mt-auto flex items-center gap-3 pt-6">
                      <Avatar name={review.reviewer?.name ?? "Buyer"} image={review.reviewer?.image} />
                      <span className="min-w-0">
                        <span className="block font-semibold">{review.reviewer?.name ?? "Former member"}</span>
                        <Link href={`/products/${review.product?.slug}`} className="muted block truncate text-sm underline underline-offset-2">
                          {review.product?.name}
                        </Link>
                      </span>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>
      )}

      {recent.length > 0 && (
        <section className="section">
          <Reveal className="shell">
            <SectionHead
              title="Recently added"
              text="Fresh files that just passed our review."
              link={{ href: "/explore?sort=recent", label: "See what is new" }}
            />
            <ProductGrid products={recent.slice(0, 3)} swipe />
          </Reveal>
        </section>
      )}

      <section className="section border-t border-base-300 bg-base-100">
        <Reveal className="shell">
          <SectionHead title="How it works" />
          <ol className="grid gap-8 lg:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="tip-in border-t-4 border-primary pt-5">
                <h3 className="text-xl font-bold">
                  <span className="mr-2 text-accent">{index + 1}</span>
                  {step.title}
                </h3>
                <p className="muted mt-2 text-pretty leading-relaxed">{step.text}</p>
              </li>
            ))}
          </ol>
        </Reveal>
      </section>

      <section className="hero-room overflow-clip bg-primary text-primary-content">
        <Reveal className="shell grid items-center gap-10 py-14 lg:grid-cols-[1.4fr_1fr] lg:py-20">
          <div>
            <h2 className="heading">Sell the files you already make</h2>
            <p className="mt-4 max-w-xl text-pretty text-lg leading-relaxed text-primary-content/85">
              Open a store, upload your first product and keep 90% of every sale. We take care of
              payments and delivery.
            </p>
            <Link href="/become-a-seller" className="btn btn-accent btn-lg mt-8">
              Become a Seller
            </Link>
          </div>
          <ArtGroup kinds={["kit", "illustration"]} />
        </Reveal>
      </section>
    </>
  );
}
