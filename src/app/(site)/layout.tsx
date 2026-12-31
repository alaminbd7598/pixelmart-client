import { Footer } from "@/components/layout/footer";
import { Navbar, type NavUser } from "@/components/layout/navbar";
import { getSession } from "@/lib/session";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  // A database problem must not take the public pages down.
  const session = await getSession().catch(() => null);
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="btn btn-primary fixed left-4 top-3 z-50 -translate-y-24 focus:translate-y-0">
        Skip to content
      </a>
      <Navbar initialUser={(session?.user as NavUser | undefined) ?? null} />
      <main id="main" className="flex flex-1 flex-col">
        {children}
      </main>
      <Footer />
    </div>
  );
}
