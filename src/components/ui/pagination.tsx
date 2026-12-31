import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import type { Meta } from "@/lib/types";

/** 1 … 4 5 6 … 12 */
function pagesToShow(page: number, total: number) {
  const wanted = [1, page - 1, page, page + 1, total].filter((value) => value >= 1 && value <= total);
  const unique = [...new Set(wanted)].sort((a, b) => a - b);
  return unique.flatMap((value, index) =>
    index && value - unique[index - 1] > 1 ? [null, value] : [value],
  );
}

type Props = { meta: Meta; noun?: string } & (
  | { href: (page: number) => string; onPage?: never }
  | { onPage: (page: number) => void; href?: never }
);

/** Works with links (Explore, so the page is in the URL) or with a callback (dashboard tables). */
export function Pagination({ meta, noun = "results", href, onPage }: Props) {
  const { page, totalPages, total, pageSize } = meta;
  if (!total) return null;
  const from = (page - 1) * pageSize + 1;
  const control = (target: number, label: React.ReactNode, name: string, disabled = false) => {
    const className = `btn btn-sm ${target === page && !disabled ? "btn-primary" : "btn-ghost"} ${disabled ? "btn-disabled" : ""}`;
    const shared = {
      className,
      "aria-label": name,
      "aria-current": target === page && !disabled ? ("page" as const) : undefined,
    };
    if (disabled) return <span {...shared} aria-disabled="true">{label}</span>;
    return href ? (
      <Link {...shared} href={href(target)}>
        {label}
      </Link>
    ) : (
      <button {...shared} type="button" onClick={() => onPage!(target)}>
        {label}
      </button>
    );
  };
  return (
    <nav
      className="flex flex-wrap items-center justify-between gap-3 pt-5"
      aria-label={`Pages of ${noun}`}
    >
      <p className="muted text-sm tabular-nums">
        {from}–{Math.min(total, from + pageSize - 1)} of {total} {noun}
      </p>
      {totalPages > 1 && (
        <ul className="flex items-center gap-1">
          <li>{control(page - 1, <ChevronLeft className="size-4" />, "Previous page", page <= 1)}</li>
          {pagesToShow(page, totalPages).map((value, index) => (
            <li key={value ?? `gap-${index}`}>
              {value === null ? <span className="px-1">…</span> : control(value, value, `Page ${value}`)}
            </li>
          ))}
          <li>
            {control(page + 1, <ChevronRight className="size-4" />, "Next page", page >= totalPages)}
          </li>
        </ul>
      )}
    </nav>
  );
}
