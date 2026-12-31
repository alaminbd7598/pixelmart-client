"use client";

import { SlidersHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Modal } from "@/components/ui/modal";
import { toQuery } from "@/lib/query";
import type { Category } from "@/lib/types";
import { SearchBox } from "./search-box";

export interface ExploreQuery {
  search?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  rating?: string;
  fileType?: string;
  sort?: string;
}

export const sortOptions = [
  { value: "recent", label: "Recently added" },
  { value: "popular", label: "Best selling" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

/** Every control writes to the URL. The server reads the URL and MongoDB does the filtering. */
export function ExploreFilters({
  query,
  categories,
  fileTypes,
  children,
}: {
  query: ExploreQuery;
  categories: Category[];
  fileTypes: string[];
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  // Any change starts again from page 1.
  const apply = (changes: ExploreQuery) =>
    startTransition(() =>
      router.push(`/explore${toQuery({ ...query, ...changes })}`, { scroll: false }),
    );
  const active = [query.category, query.minPrice || query.maxPrice, query.rating, query.fileType].filter(Boolean).length;

  const categoryList = [{ slug: "", name: "All categories", productCount: undefined }, ...categories];
  const controls = (
    <>
      <fieldset>
        <legend className="mb-2 font-semibold">Category</legend>
        <ul className="space-y-0.5">
          {categoryList.map((category) => {
            const selected = (query.category ?? "") === category.slug;
            return (
              <li key={category.slug}>
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => apply({ category: category.slug })}
                  className={`flex w-full items-center justify-between rounded-field px-3 py-2 text-left transition-colors ${selected ? "bg-primary font-semibold text-primary-content" : "hover:bg-base-300/60"}`}
                >
                  {category.name}
                  {category.productCount !== undefined && (
                    <span className="text-sm tabular-nums">{category.productCount}</span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </fieldset>
      <form
        key={`${query.minPrice}-${query.maxPrice}`}
        onSubmit={(event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          apply({ minPrice: String(form.get("minPrice")), maxPrice: String(form.get("maxPrice")) });
        }}
      >
        <fieldset>
          <legend className="mb-2 font-semibold">Price in USD</legend>
          <div className="flex items-center gap-2">
            <input name="minPrice" type="number" min={0} step="any" defaultValue={query.minPrice} placeholder="Min" aria-label="Lowest price" className="input" />
            <input name="maxPrice" type="number" min={0} step="any" defaultValue={query.maxPrice} placeholder="Max" aria-label="Highest price" className="input" />
            <button className="btn btn-primary">Set</button>
          </div>
        </fieldset>
      </form>
      <label className="block">
        <span className="mb-2 block font-semibold">Rating</span>
        <select className="select" value={query.rating ?? ""} onChange={(event) => apply({ rating: event.target.value })}>
          <option value="">Any rating</option>
          <option value="4.5">4.5 stars and up</option>
          <option value="4">4 stars and up</option>
          <option value="3">3 stars and up</option>
        </select>
      </label>
      <label className="block">
        <span className="mb-2 block font-semibold">File type</span>
        <select className="select" value={query.fileType ?? ""} onChange={(event) => apply({ fileType: event.target.value })}>
          <option value="">Any file type</option>
          {fileTypes.map((type) => (
            <option key={type} value={type}>
              {type.toUpperCase()}
            </option>
          ))}
        </select>
      </label>
      {active > 0 && (
        <button
          type="button"
          className="btn btn-ghost w-full"
          onClick={() => apply({ category: "", minPrice: "", maxPrice: "", rating: "", fileType: "" })}
        >
          Clear filters
        </button>
      )}
    </>
  );

  return (
    <>
      <SearchBox defaultValue={query.search ?? ""} onSearch={(search) => apply({ search })} />
      <div className="filter-bar lg:hidden">
        <button type="button" className="btn btn-sm border-base-300 bg-base-100" aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <SlidersHorizontal className="size-4" /> Filters{active ? ` (${active})` : ""}
        </button>
        {categoryList.map((category) => {
          const selected = (query.category ?? "") === category.slug;
          return (
            <button
              key={category.slug}
              type="button"
              aria-pressed={selected}
              onClick={() => apply({ category: category.slug })}
              className={`btn btn-sm ${selected ? "btn-primary" : "border-base-300 bg-base-100"}`}
            >
              {category.slug ? category.name : "All"}
            </button>
          );
        })}
      </div>
      {open && (
        <Modal title="Filters" onClose={() => setOpen(false)}>
          <div className="space-y-6">{controls}</div>
          <button type="button" className="btn btn-accent btn-lg mt-6 w-full" onClick={() => setOpen(false)}>
            Show products
          </button>
        </Modal>
      )}
      <div className="mt-4 grid gap-8 lg:mt-8 lg:grid-cols-[16rem_1fr]">
        <aside className="max-lg:hidden">
          <div className="space-y-7">{controls}</div>
        </aside>
        <div>
          <label className="mb-4 flex items-center justify-between gap-3 lg:mb-6 lg:justify-end">
            <span className="shrink-0 font-medium">Sort by</span>
            <select
              className="select max-w-56"
              value={query.sort ?? "recent"}
              onChange={(event) => apply({ sort: event.target.value })}
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <div className={`transition-opacity ${pending ? "opacity-50" : ""}`} aria-busy={pending}>
            {children}
          </div>
        </div>
      </div>
    </>
  );
}
