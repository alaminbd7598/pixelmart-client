"use client";

import {
  BadgeDollarSign, Boxes, ChartColumn, CreditCard, Download, FolderTree, Heart, LayoutDashboard,
  LogOut, MessageSquareText, PackagePlus, Receipt, Store, UserRound, Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { TabBar } from "@/components/layout/tab-bar";
import { Logo, LogoMark } from "@/components/ui/logo";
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

/** The four pages of each menu that stay visible at the bottom of a phone. */
const quick: Record<Role, { path: string; label: string }[]> = {
  buyer: [
    { path: "", label: "Overview" },
    { path: "/purchases", label: "Purchases" },
    { path: "/downloads", label: "Downloads" },
    { path: "/wishlist", label: "Wishlist" },
  ],
  seller: [
    { path: "", label: "Overview" },
    { path: "/products", label: "Products" },
    { path: "/products/add", label: "Add" },
    { path: "/sales", label: "Sales" },
  ],
  admin: [
    { path: "", label: "Overview" },
    { path: "/products", label: "Products" },
    { path: "/orders", label: "Orders" },
    { path: "/users", label: "Users" },
  ],
};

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
  const logout = useLogout();
  const base = `/dashboard/${role}`;
  // The longest match wins, so "Add Product" does not also light up "My Products".
  const current = [...menus[role]]
    .sort((a, b) => b[0].length - a[0].length)
    .find(([path]) => (path ? pathname.startsWith(base + path) : pathname === base));

  const iconOf = (path: string) => menus[role].find((item) => item[0] === path)![2];

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16.5rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-neutral text-neutral-content lg:flex">
        <div className="flex h-16 shrink-0 items-center px-5">
          <Logo light />
        </div>
        <nav aria-label="Dashboard" className="flex-1 px-3 py-4">
          <ul className="space-y-1">
            {menus[role].map(([path, label, Icon]) => {
              const active = current?.[0] === path;
              return (
                <li key={path}>
                  <Link
                    href={base + path}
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
          <Link href={`${base}/profile`} className="flex items-center gap-3">
            <Avatar name={user.name} image={user.image} />
            <span className="min-w-0">
              <span className="block truncate font-semibold">{user.name}</span>
              <span className="block truncate text-sm text-neutral-content/75">{user.email}</span>
            </span>
          </Link>
        </div>
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-base-300 bg-base-100 px-4 sm:px-6 lg:h-16 lg:px-8">
          <Link href="/" className="lg:hidden" aria-label="PixelMart home">
            <LogoMark />
          </Link>
          <p className="truncate font-semibold">
            <span className="capitalize">{role}</span> dashboard
          </p>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <Link href="/explore" className="btn btn-ghost btn-sm">
              Visit shop
            </Link>
            <button type="button" className="btn btn-ghost btn-sm max-lg:hidden" onClick={logout}>
              <LogOut className="size-4" />
              Logout
            </button>
          </div>
        </header>
        <main className="flex-1 px-4 py-6 sm:px-6 lg:py-8 lg:px-8">
          <div key={pathname} className="page-in">
            {children}
          </div>
        </main>
      </div>
      <TabBar
        tabs={quick[role].map(({ path, label }) => ({ href: base + path, label, icon: iconOf(path) }))}
        more={menus[role]
          .filter(([path]) => !quick[role].some((item) => item.path === path))
          .map(([path, label, icon]) => ({ href: base + path, label, icon }))}
        title={user.name}
        isActive={(href) => href === base + (current?.[0] ?? " ")}
      >
        {(close) => (
          <button
            type="button"
            className="btn btn-outline mt-4 w-full"
            onClick={() => {
              close();
              void logout();
            }}
          >
            <LogOut className="size-4" /> Logout
          </button>
        )}
      </TabBar>
    </div>
  );
}
