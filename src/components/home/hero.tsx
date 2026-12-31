import Link from "next/link";
import { SearchBox } from "@/components/product/search-box";
import { plural } from "@/lib/format";
import { Shelf } from "./shelf";

const popular = ["React", "Figma", "Icons", "Portfolio"];

export function Hero({
  stats,
}: {
  stats: { products: number; creators: number; downloadsSold: number };
}) {
  return (
    <section className="hero-room overflow-clip bg-primary text-primary-content">
      <div className="shell grid items-center gap-12 pb-16 pt-12 lg:grid-cols-[1fr_1.05fr] lg:py-20">
        <div className="hero-text">
          <h1 className="text-4xl font-extrabold leading-[1.05] sm:text-5xl lg:text-6xl">
            Good files, ready to use today.
          </h1>
          <p className="mt-5 max-w-xl text-pretty text-lg leading-relaxed">
            Find templates, UI kits, code and graphics made by independent creators. Pay once,
            download at once, and keep the file.
          </p>
          <div className="mt-8 max-w-xl">
            <SearchBox />
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              Popular:
              {popular.map((term) => (
                <Link key={term} href={`/explore?search=${term}`} className="font-medium underline underline-offset-4">
                  {term}
                </Link>
              ))}
            </p>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link href="/explore" className="btn btn-accent btn-lg">
              Explore Products
            </Link>
            {stats.products > 0 && (
              <p className="tabular-nums">
                {plural(stats.products, "product")} from {plural(stats.creators, "creator")}
              </p>
            )}
          </div>
        </div>
        <Shelf />
      </div>
    </section>
  );
}
