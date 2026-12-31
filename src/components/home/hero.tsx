"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { SearchBox } from "@/components/product/search-box";
import { plural } from "@/lib/format";
import { type ArtKind, ArtTile } from "./asset-art";

const shelf: { kind: ArtKind; label: string; category: string }[] = [
  { kind: "template", label: "Website templates", category: "website-templates" },
  { kind: "illustration", label: "Illustrations", category: "illustrations" },
  { kind: "kit", label: "UI kits", category: "ui-kits" },
  { kind: "slides", label: "Slide decks", category: "presentation-templates" },
  { kind: "code", label: "Source code", category: "source-code" },
  { kind: "ebook", label: "E-books", category: "e-books" },
];

const popular = ["React", "Figma", "Icons", "Portfolio"];

export function Hero({
  stats,
}: {
  stats: { products: number; creators: number; downloadsSold: number };
}) {
  return (
    <section className="border-b border-base-300 bg-secondary">
      <div className="shell grid items-center gap-12 py-12 lg:grid-cols-[1.05fr_1fr] lg:py-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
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
            <Link href="/explore" className="btn btn-primary btn-lg">
              Explore Products
            </Link>
            {stats.products > 0 && (
              <p className="tabular-nums">
                {plural(stats.products, "product")} from {plural(stats.creators, "creator")}
              </p>
            )}
          </div>
        </motion.div>
        <ul className="grid grid-cols-3 gap-3 sm:gap-4">
          {shelf.map((item, index) => (
            <motion.li
              key={item.kind}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.45, delay: 0.1 + index * 0.06 }}
            >
              <Link href={`/explore?category=${item.category}`} className="block">
                <ArtTile kind={item.kind} className="aspect-[4/5]" />
                <span className="mt-2 block text-sm font-semibold">{item.label}</span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}
