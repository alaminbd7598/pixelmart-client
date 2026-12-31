"use client";

import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId } from "react";

/** The same search is used in the hero and on the Explore page. */
export function SearchBox({
  defaultValue = "",
  onSearch,
  placeholder = "Search by name, creator, software or type",
}: {
  defaultValue?: string;
  /** Explore passes this to keep its filters. Elsewhere the search opens Explore. */
  onSearch?: (term: string) => void;
  placeholder?: string;
}) {
  const router = useRouter();
  const id = useId();
  return (
    <form
      role="search"
      action="/explore"
      className="flex w-full items-center gap-2 rounded-box border border-[#a39c8b] bg-base-100 p-1.5 pl-4 text-base-content focus-within:border-primary"
      onSubmit={(event) => {
        event.preventDefault();
        const term = String(new FormData(event.currentTarget).get("search") ?? "").trim();
        if (onSearch) onSearch(term);
        else router.push(term ? `/explore?search=${encodeURIComponent(term)}` : "/explore");
      }}
    >
      <Search className="size-5 shrink-0" aria-hidden="true" />
      <label htmlFor={id} className="sr-only">
        Search products
      </label>
      <input
        id={id}
        key={defaultValue}
        name="search"
        type="search"
        defaultValue={defaultValue}
        placeholder={placeholder}
        maxLength={80}
        className="min-w-0 flex-1 bg-transparent py-2 outline-none"
      />
      <button type="submit" className="btn btn-accent">
        Search
      </button>
    </form>
  );
}
