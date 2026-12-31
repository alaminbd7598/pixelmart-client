"use client";

import {
  ChevronLeft, CircleHelp, Download, FileText, Heart, House, Info, LayoutDashboard, LogOut, PackagePlus,
  Scale, Search, ShieldCheck, ShoppingBag, Sparkles, Store, UserRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Avatar } from "@/components/ui/misc";
import { Logo } from "@/components/ui/logo";
import { useSession } from "@/lib/auth-client";
import { mainLinks } from "@/lib/site";
import type { Role } from "@/lib/types";
import { useCompare, useSavedList } from "@/lib/use-cart";
import { useLogout } from "@/lib/use-logout";
import { type MenuItem, TabBar } from "./tab-bar";

export interface NavUser {
  name: string;
  image?: string | null;
  role: Role;
}

const roots = ["/", "/explore", "/cart"];
const isActive = (href: string, pathname: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

const information: MenuItem[] = [
  { href: "/about", label: "About", icon: Info },
  { href: "/contact", label: "Contact", icon: CircleHelp },
  { href: "/privacy", label: "Privacy Policy", icon: ShieldCheck },
  { href: "/terms", label: "Terms & Conditions", icon: FileText },
];

function menusFor(role: Role | undefined, cartCount: number): { tabs: MenuItem[]; more: MenuItem[] } {
  const home = { href: "/", label: "Home", icon: House };
  const explore = { href: "/explore", label: "Explore", icon: Search };
  const cart = { href: "/cart", label: "Cart", icon: ShoppingBag, count: cartCount };
  const finder = { href: "/#ai-finder", label: "Find products with AI", icon: Sparkles };
  const compare = { href: "/compare", label: "Compare products", icon: Scale };
  const profile = { href: "/profile", label: "Profile", icon: UserRound };
  const sell = { href: "/become-a-seller", label: "Become a Seller", icon: Store };
  if (role === "buyer") {
    return {
      tabs: [home, explore, cart, { href: "/dashboard/buyer/downloads", label: "Downloads", icon: Download }],
      more: [
        { href: "/dashboard/buyer", label: "Dashboard", icon: LayoutDashboard },
        { href: "/dashboard/buyer/wishlist", label: "Wishlist", icon: Heart },
        profile, compare, finder, sell, ...information,
      ],
    };
  }
  if (role) {
    const dashboard = { href: `/dashboard/${role}`, label: "Dashboard", icon: LayoutDashboard };
    const last = role === "seller"
      ? { href: "/dashboard/seller/products/add", label: "Add", icon: PackagePlus }
      : { href: "/dashboard/admin/products", label: "Review", icon: ShieldCheck };
    return { tabs: [home, explore, last, dashboard], more: [profile, compare, finder, ...information] };
  }
  return {
    tabs: [home, explore, cart, { href: "/login", label: "Login", icon: UserRound }],
    more: [finder, compare, sell, ...information],
  };
}

export function Navbar({ initialUser }: { initialUser: NavUser | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data, isPending } = useSession();
  // The server already knows who is signed in, so the menu never flashes "Login" on reload.
  const user = isPending ? initialUser : ((data?.user as NavUser | undefined) ?? null);
  const logout = useLogout();
  const cart = useSavedList("cart");
  const compare = useCompare();

  const links = mainLinks.map(({ href, label }) => {
    const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={`nav-link rounded-field px-3 py-2 font-medium transition-colors hover:bg-base-200 ${active ? "text-accent" : ""}`}
      >
        {label}
      </Link>
    );
  });

  const { tabs, more } = menusFor(user?.role, cart.items.length);

  return (
    <>
      <header className="site-header sticky top-0 z-40 border-b border-base-300 bg-base-100">
        <div className="shell flex h-14 items-center gap-6 lg:h-16">
          <div className="flex items-center">
            {!roots.includes(pathname) && (
              <button
                type="button"
                className="btn btn-square btn-ghost -ml-3 lg:hidden"
                aria-label="Back"
                onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
              >
                <ChevronLeft className="size-6" />
              </button>
            )}
            <Logo />
          </div>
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
                className="btn btn-ghost btn-square indicator max-lg:hidden"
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
            {!user && (
              <Link href="/register" className="btn btn-primary btn-sm lg:hidden">
                Register
              </Link>
            )}
          </div>
        </div>
      </header>
      <TabBar
        tabs={tabs}
        more={more}
        title={user?.name ?? "Menu"}
        isActive={isActive}
        top={(close) =>
          !user && (
            <div className="mb-4 grid grid-cols-2 gap-3">
              <Link href="/login" onClick={close} className="btn btn-outline">
                Login
              </Link>
              <Link href="/register" onClick={close} className="btn btn-primary">
                Register
              </Link>
            </div>
          )
        }
      >
        {(close) =>
          user && (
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
          )
        }
      </TabBar>
    </>
  );
}
