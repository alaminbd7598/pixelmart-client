"use client";

import {
  BadgeDollarSign, Boxes, ChartColumn, CreditCard, Download, FolderTree, Heart, LayoutDashboard,
  LogOut, Menu, MessageSquareText, PackagePlus, Receipt, Store, UserRound, Users, X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/ui/logo";
import { Avatar } from "@/components/ui/misc";
import type { Role } from "@/lib/types";
import { useLogout } from "@/lib/use-logout";

const menus = {
  buyer: [
    ["", "Overview", LayoutDashboard],
    ["/purchases", "My Purchases", Receipt],
    ["/downloads", "Downloads", Download],
    ["/wishlist", "Wishlist", Heart],
    ["/reviews", "My Reviews", MessageSquareText],
    ["/profile", "Profile", UserRound],
  ],
  seller: [
    ["", "Overview", LayoutDashboard],
    ["/products/add", "Add Product", PackagePlus],
    ["/products", "My Products", Boxes],
    ["/sales", "Sales", ChartColumn],
    ["/earnings", "Earnings", BadgeDollarSign],
    ["/reviews", "Reviews", MessageSquareText],
    ["/library", "My Library", Download],
    ["/profile", "Profile", UserRound],
  ],
  admin: [
    ["", "Overview", LayoutDashboard],
    ["/users", "Users", Users],
    ["/sellers", "Seller Applications", Store],
    ["/products", "Products", Boxes],
    ["/categories", "Categories", FolderTree],
    ["/orders", "Orders", Receipt],
    ["/payments", "Payments", CreditCard],
    ["/reviews", "Reviews", MessageSquareText],
    ["/profile", "Profile", UserRound],
  ],
} as const;

export function DashboardShell({
  role,
  user,
  children,
}: {
  role: Role;
  user: { name: string; email: string; image?: string | null };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const logout = useLogout();
  const base = `/dashboard/${role}`;
  // The longest match wins, so "Add Product" does not also light up "My Products".
  const current = [...menus[role]]
    .sort((a, b) => b[0].length - a[0].length)
    .find(([path]) => (path ? pathname.startsWith(base + path) : pathname === base));

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16.5rem_1fr]">
      {open && (
        <button type="button" aria-label="Close menu" className="fixed inset-0 z-40 bg-neutral/50 lg:hidden" onClick={() => setOpen(false)} />
      )}
      <aside
        id="sidebar"
        className={`fixed inset-y-0 left-0 z-50 flex w-[16.5rem] flex-col overflow-y-auto bg-neutral text-neutral-content transition-transform lg:sticky lg:top-0 lg:h-dvh lg:visible lg:translate-x-0 ${open ? "visible translate-x-0" : "invisible -translate-x-full"}`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-5">
          <Logo light />
          <button type="button" className="btn btn-square btn-ghost btn-sm lg:hidden" aria-label="Close menu" onClick={() => setOpen(false)}>
            <X className="size-5" />
          </button>
        </div>
        <nav aria-label="Dashboard" className="flex-1 px-3 py-4">
          <ul className="space-y-1">
            {menus[role].map(([path, label, Icon]) => {
              const active = current?.[0] === path;
              return (
                <li key={path}>
                  <Link
                    href={base + path}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-field px-3 py-2.5 font-medium transition-colors ${active ? "bg-neutral-content text-neutral" : "hover:bg-neutral-content/10"}`}
                  >
                    <Icon className="size-5" aria-hidden="true" />
                    {label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="border-t border-neutral-content/15 p-4">
          <Link href={`${base}/profile`} className="flex items-center gap-3" onClick={() => setOpen(false)}>
            <Avatar name={user.name} image={user.image} />
            <span className="min-w-0">
              <span className="block truncate font-semibold">{user.name}</span>
              <span className="block truncate text-sm text-neutral-content/75">{user.email}</span>
            </span>
          </Link>
        </div>
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-base-300 bg-base-100 px-4 sm:px-6 lg:px-8">
          <button type="button" className="btn btn-square btn-ghost lg:hidden" aria-label="Open menu" aria-expanded={open} aria-controls="sidebar" onClick={() => setOpen(true)}>
            <Menu className="size-5" />
          </button>
          <p className="truncate font-semibold">
            <span className="capitalize">{role}</span>
            <span className="hidden sm:inline"> dashboard</span>
          </p>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <Link href="/explore" className="btn btn-ghost btn-sm">
              Visit shop
            </Link>
            <button type="button" className="btn btn-ghost btn-sm" onClick={logout}>
              <LogOut className="size-4" />
              <span className="sr-only sm:not-sr-only">Logout</span>
            </button>
          </div>
        </header>
        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
          <div key={pathname} className="page-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
