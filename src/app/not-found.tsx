import Link from "next/link";
import { Logo } from "@/components/ui/logo";

export default function NotFound() {
  return (
    <main className="shell flex min-h-dvh flex-col py-8">
      <Logo />
      <div className="my-auto max-w-xl py-16">
        <p className="font-display text-7xl font-bold text-accent">404</p>
        <h1 className="heading mt-4">We could not find that page</h1>
        <p className="muted mt-3 text-pretty text-lg">
          The link may be old, or the product may no longer be on sale.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/explore" className="btn btn-accent">
            Explore Products
          </Link>
          <Link href="/" className="btn btn-outline">
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
