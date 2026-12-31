import Link from "next/link";

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="7" fill="var(--color-primary)" />
      <path fill="#f7f4ec" d="M8 7h5v18H8zM13 7h6v5h-6zM13 16h6v5h-6z" />
      <path fill="#ee6c3f" d="M19 12h5v4h-5z" />
    </svg>
  );
}

/** Same size and style in the navbar, footer, login pages and dashboards. */
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5" aria-label="PixelMart home">
      <LogoMark />
      <span
        className={`font-display text-xl font-bold tracking-tight ${light ? "text-neutral-content" : "text-base-content"}`}
      >
        PixelMart
      </span>
    </Link>
  );
}
