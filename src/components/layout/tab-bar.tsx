"use client";

import { Ellipsis, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Modal } from "@/components/ui/modal";

export interface MenuItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** A number on the icon, such as the products in the cart. */
  count?: number;
}

/**
 * The menu at the bottom of phones and tablets, where a thumb can reach it.
 * Four places are always visible. "More" opens the rest in a sheet.
 */
export function TabBar({
  tabs,
  more,
  title,
  isActive,
  top,
  children,
}: {
  tabs: MenuItem[];
  more: MenuItem[];
  title: string;
  isActive: (href: string, pathname: string) => boolean;
  top?: (close: () => void) => React.ReactNode;
  children?: (close: () => void) => React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const elsewhere = !tabs.some((tab) => isActive(tab.href, pathname)) && more.some((item) => isActive(item.href, pathname));

  return (
    <>
      <nav className="tab-bar lg:hidden" aria-label="Quick menu">
        {tabs.map(({ href, label, icon: Icon, count }) => (
          <Link key={href} href={href} className="tab-item" aria-current={isActive(href, pathname) ? "page" : undefined}>
            <span className="tab-icon">
              <Icon className="size-[1.375rem]" aria-hidden="true" />
              {Boolean(count) && <span className="tab-count">{count}</span>}
            </span>
            {label}
          </Link>
        ))}
        <button type="button" className="tab-item" data-active={open || elsewhere || undefined} aria-haspopup="dialog" onClick={() => setOpen(true)}>
          <span className="tab-icon">
            <Ellipsis className="size-[1.375rem]" aria-hidden="true" />
          </span>
          More
        </button>
      </nav>
      {open && (
        <Modal title={title} onClose={close}>
          {top?.(close)}
          <ul className="-mx-2">
            {more.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={close}
                  aria-current={isActive(href, pathname) ? "page" : undefined}
                  className="flex min-h-12 items-center gap-4 rounded-field px-2 font-medium active:bg-base-200 aria-[current=page]:text-accent"
                >
                  <Icon className="size-5" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
          {children?.(close)}
        </Modal>
      )}
    </>
  );
}
