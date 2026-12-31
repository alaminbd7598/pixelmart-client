import { Star } from "lucide-react";
import Link from "next/link";
import { money } from "@/lib/format";

export function Stars({ value, size = "size-4" }: { value: number; size?: string }) {
  return (
    <span className="inline-flex" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const fill = Math.max(0, Math.min(1, value - star + 1));
        return (
          <span key={star} className="relative">
            <Star className={`${size} fill-base-300 stroke-none`} />
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className={`${size} fill-warning stroke-none`} />
            </span>
          </span>
        );
      })}
    </span>
  );
}

export function Rating({ value, count }: { value: number; count: number }) {
  if (!count) return <span className="muted text-sm">No reviews yet</span>;
  return (
    <span className="inline-flex items-center gap-1.5 text-sm">
      <Star className="size-4 fill-warning stroke-none" aria-hidden="true" />
      <span className="font-semibold">{value.toFixed(1)}</span>
      <span className="muted">
        ({count}
        <span className="sr-only"> reviews</span>)
      </span>
    </span>
  );
}

export function Price({
  price,
  discountPrice,
  large = false,
}: {
  price: number;
  discountPrice: number | null;
  large?: boolean;
}) {
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      <span className={`font-display font-bold tabular-nums ${large ? "text-3xl" : "text-lg"}`}>
        {money(discountPrice ?? price)}
      </span>
      {discountPrice !== null && (
        <span className={`muted tabular-nums line-through ${large ? "text-lg" : "text-sm"}`}>
          <span className="sr-only">Regular price </span>
          {money(price)}
        </span>
      )}
    </span>
  );
}

export function SectionHead({
  title,
  text,
  link,
}: {
  title: string;
  text?: string;
  link?: { href: string; label: string };
}) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4 sm:mb-8 lg:mb-10">
      <div className="max-w-2xl">
        <h2 className="heading">{title}</h2>
        {text && <p className="muted mt-1.5 text-pretty leading-relaxed sm:mt-3">{text}</p>}
      </div>
      {link && (
        <Link href={link.href} className="btn btn-outline btn-primary shrink-0 max-sm:btn-sm" aria-label={link.label}>
          <span className="sm:hidden">See all</span>
          <span className="max-sm:hidden">{link.label}</span>
        </Link>
      )}
    </div>
  );
}

export function Empty({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="panel flex flex-col items-center px-6 py-14 text-center">
      <svg viewBox="0 0 48 32" className="h-12 text-primary/25" aria-hidden="true" fill="currentColor">
        <path d="M0 0h12v8H0zM16 0h20v8H16zM0 12h28v8H0zM32 12h16v8H32zM8 24h12v8H8z" />
      </svg>
      <h3 className="mt-5 text-xl font-bold">{title}</h3>
      <p className="muted mt-2 max-w-md text-pretty">{text}</p>
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

const badgeStyles: Record<string, string> = {
  approved: "bg-success/12 text-success",
  completed: "bg-success/12 text-success",
  paid: "bg-success/12 text-success",
  active: "bg-success/12 text-success",
  visible: "bg-success/12 text-success",
  pending: "bg-warning/25 text-[#6b4a00]",
  unpaid: "bg-warning/25 text-[#6b4a00]",
  rejected: "bg-error/10 text-error",
  failed: "bg-error/10 text-error",
  blocked: "bg-error/10 text-error",
  removed: "bg-error/10 text-error",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-md px-2 py-0.5 text-xs font-semibold capitalize ${badgeStyles[status] ?? "bg-base-300 text-base-content"}`}
    >
      {status}
    </span>
  );
}

export function Avatar({
  name,
  image,
  className = "size-10 text-sm",
}: {
  name: string;
  image?: string | null;
  className?: string;
}) {
  const initials = name
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <span
      className={`relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-secondary font-semibold text-secondary-content ${className}`}
    >
      {initials}
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 size-full object-cover"
        />
      )}
    </span>
  );
}
