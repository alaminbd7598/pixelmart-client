"use client";

import { LogOut, Menu, Scale, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Avatar } from "@/components/ui/misc";
import { Logo } from "@/components/ui/logo";
import { useSession } from "@/lib/auth-client";
import { mainLinks } from "@/lib/site";
import type { Role } from "@/lib/types";
import { useCompare, useSavedList } from "@/lib/use-cart";
import { useLogout } from "@/lib/use-logout";

export interface NavUser {
  name: string;
  image?: string | null;
  role: Role;
}

export function Navbar({ initialUser }: { initialUser: NavUser | null }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { data, isPending } = useSession();
  // The server already knows who is signed in, so the menu never flashes "Login" on reload.
  const user = isPending ? initialUser : ((data?.user as NavUser | undefined) ?? null);
  const logout = useLogout();
  const cart = useSavedList("cart");
  const compare = useCompare();
  const close = () => setOpen(false);

  const links = mainLinks.map(({ href, label }) => {
    const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
    return (
      <Link
        key={href}
        href={href}
        onClick={close}
        aria-current={active ? "page" : undefined}
        className={`nav-link rounded-field px-3 py-2 font-medium transition-colors hover:bg-base-200 ${active ? "text-accent" : ""}`}
      >
        {label}
      </Link>
    );
  });

  return (
    <header className="site-header sticky top-0 z-40 border-b border-base-300 bg-base-100">
      <div className="shell flex h-16 items-center gap-6">
        <Logo />
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {links}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {compare.ids.length > 0 && (
            <Link
              href="/compare"
              className="btn btn-ghost btn-square indicator"
              aria-label={`Compare ${compare.ids.length} products`}
            >
              <Scale className="size-5" />
              <span className="badge indicator-item badge-primary badge-xs">{compare.ids.length}</span>
            </Link>
          )}
          {(!user || user.role === "buyer") && (
            <Link
              href="/cart"
              className="btn btn-ghost btn-square indicator"
              aria-label={`Cart with ${cart.items.length} products`}
            >
              <ShoppingBag className="size-5" />
              {cart.items.length > 0 && (
                <span className="badge indicator-item badge-accent badge-xs">{cart.items.length}</span>
              )}
            </Link>
          )}
          <div className="hidden items-center gap-2 lg:flex">
            {user ? (
              <>
                <Link href={`/dashboard/${user.role}`} className="btn btn-primary">
                  Dashboard
                </Link>
                <button type="button" onClick={logout} className="btn btn-ghost">
                  <LogOut className="size-4" /> Logout
                </button>
                <Link href="/profile" aria-label="Your profile">
                  <Avatar name={user.name} image={user.image} />
                </Link>
              </>
            ) : (
              <>
                <Link href="/login" className="btn btn-ghost">
                  Login
                </Link>
                <Link href="/register" className="btn btn-primary">
                  Register
                </Link>
              </>
            )}
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-square lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div id="mobile-menu" className="page-in border-t border-base-300 bg-base-100 lg:hidden">
          <nav className="shell flex flex-col gap-1 py-4" aria-label="Main">
            {links}
            <div className="mt-3 grid grid-cols-2 gap-2">
              {user ? (
                <>
                  <Link href={`/dashboard/${user.role}`} onClick={close} className="btn btn-primary">
                    Dashboard
                  </Link>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => {
                      close();
                      void logout();
                    }}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={close} className="btn btn-outline">
                    Login
                  </Link>
                  <Link href="/register" onClick={close} className="btn btn-primary">
                    Register
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
