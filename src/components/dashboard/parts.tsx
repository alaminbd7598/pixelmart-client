"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import { useState } from "react";
import { Pagination } from "@/components/ui/pagination";
import { api, errorText } from "@/lib/api";
import { toQuery } from "@/lib/query";
import type { Paged } from "@/lib/types";

export function PageTitle({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap lg:mb-7 items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold lg:text-3xl">{title}</h1>
        {text && <p className="muted mt-1.5 max-w-2xl text-pretty">{text}</p>}
      </div>
      {children}
    </div>
  );
}

export function LoadError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert" className="panel flex flex-wrap items-center justify-between gap-4 p-6">
      <p>{errorText(error)}</p>
      <button type="button" className="btn btn-outline" onClick={retry}>
        Try again
      </button>
    </div>
  );
}

/** One strip of numbers instead of a wall of identical cards. */
export function Stats({ items }: { items: { label: string; value: React.ReactNode; note?: string }[] }) {
  return (
    <dl className="panel grid grid-cols-2 gap-px overflow-hidden bg-base-300 md:grid-cols-4">
      {items.map((item, index) => (
        <div key={item.label} className="stat-cell flex flex-col bg-base-100 p-5" style={{ "--i": index } as React.CSSProperties}>
          <dt className="muted text-sm">{item.label}</dt>
          <dd className="mt-1 font-display text-2xl font-bold tabular-nums">{item.value}</dd>
          {item.note && <dd className="muted mt-0.5 text-sm">{item.note}</dd>}
        </div>
      ))}
    </dl>
  );
}

export function Panel({ title, action, children, className = "" }: { title: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`panel min-w-0 p-5 sm:p-6 ${className}`}>
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="text-lg font-bold">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Loads one page of a list from the API. Search and filters go back to page 1. */
export function useTable<T, Extra = unknown>(key: string, path: string, defaults: Record<string, string> = {}) {
  const [filters, setFilters] = useState<Record<string, string>>(defaults);
  const [page, setPage] = useState(1);
  const query = useQuery({
    queryKey: [key, filters, page],
    queryFn: () => api<Paged<T> & Extra>(`${path}${toQuery({ ...filters, page })}`),
    placeholderData: keepPreviousData,
  });
  // Deleting the last row of the last page would otherwise leave an empty page behind.
  const lastPage = query.data?.meta.totalPages;
  if (lastPage && page > lastPage) setPage(lastPage);
  return {
    query,
    filters,
    page,
    setPage,
    setFilter(name: string, value: string) {
      setFilters((current) => ({ ...current, [name]: value }));
      setPage(1);
    },
  };
}

export type Table<T, Extra = unknown> = ReturnType<typeof useTable<T, Extra>>;

export function TableSearch({ label, value, onSearch }: { label: string; value: string; onSearch: (value: string) => void }) {
  return (
    <form
      role="search"
      className="join w-full sm:w-80"
      onSubmit={(event) => {
        event.preventDefault();
        onSearch(String(new FormData(event.currentTarget).get("q")).trim());
      }}
    >
      <input
        name="q"
        type="search"
        aria-label={label}
        placeholder={label}
        defaultValue={value}
        maxLength={80}
        className="input join-item"
        onChange={(event) => {
          if (!event.target.value && value) onSearch("");
        }}
      />
      <button className="btn btn-primary join-item" aria-label="Search">
        <Search className="size-4" />
      </button>
    </form>
  );
}

export function FilterSelect({ label, value, options, onChange }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (value: string) => void }) {
  return (
    <select aria-label={label} className="select min-w-0 flex-1 basis-32 sm:flex-none sm:basis-48" value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="">{label}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export const asOptions = (values: string[]) =>
  values.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }));

export interface Column<T> {
  head: string;
  cell: (row: T) => React.ReactNode;
  align?: "right";
}

export function DataTable<T extends { _id: string }>({
  table,
  columns,
  noun,
  empty,
  toolbar,
}: {
  table: { query: { data?: Paged<T>; isPending: boolean; isError: boolean; isPlaceholderData: boolean; error: unknown; refetch: () => unknown }; setPage: (page: number) => void };
  columns: Column<T>[];
  noun: string;
  empty: string;
  toolbar?: React.ReactNode;
}) {
  const { data, isPending, isError, error, refetch, isPlaceholderData } = table.query;
  return (
    <div>
      {toolbar && <div className="mb-5 flex flex-wrap gap-3">{toolbar}</div>}
      {isError ? (
        <LoadError error={error} retry={() => void refetch()} />
      ) : (
        <>
          <div className="stack-panel overflow-x-auto" aria-busy={isPending || isPlaceholderData}>
            <table className={`table stack-table [&_td]:px-3 [&_th]:px-3 ${isPlaceholderData ? "opacity-60" : ""}`}>
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column.head} scope="col" className={`whitespace-nowrap ${column.align === "right" ? "text-right" : ""}`}>
                      {column.head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isPending &&
                  Array.from({ length: 5 }, (_, index) => (
                    <tr key={index}>
                      <td colSpan={columns.length}>
                        <div className="skeleton h-8 w-full" />
                      </td>
                    </tr>
                  ))}
                {data?.items.map((row) => (
                  <tr key={row._id} className="hover:bg-base-200/60">
                    {columns.map((column) => (
                      <td key={column.head} data-label={column.head} className={column.align === "right" ? "text-right tabular-nums" : ""}>
                        {column.cell(row)}
                      </td>
                    ))}
                  </tr>
                ))}
                {data?.items.length === 0 && (
                  <tr>
                    <td colSpan={columns.length} className="px-6 py-14 text-center text-base">
                      {empty}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {data && <Pagination meta={data.meta} noun={noun} onPage={table.setPage} />}
        </>
      )}
    </div>
  );
}

export function Thumb({ src, name, sub }: { src: string; name: string; sub?: string }) {
  return (
    <span className="flex items-center md:min-w-52 gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" loading="lazy" className="aspect-[4/3] w-14 shrink-0 rounded object-cover" />
      <span>
        <span className="line-clamp-2 font-semibold">{name}</span>
        {sub && <span className="muted text-sm">{sub}</span>}
      </span>
    </span>
  );
}

export function Details({ rows }: { rows: [string, React.ReactNode][] }) {
  return (
    <dl className="divide-y divide-base-300">
      {rows.map(([label, value]) => (
        <div key={label} className="grid gap-1 py-2.5 sm:grid-cols-[10rem_1fr]">
          <dt className="muted">{label}</dt>
          <dd className="min-w-0 break-words font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
