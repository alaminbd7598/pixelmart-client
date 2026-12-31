import type { Metadata } from "next";
import Link from "next/link";
import { ArtTile } from "@/components/home/asset-art";

export const metadata: Metadata = { title: "About" };

const principles = [
  { title: "Real people check products", text: "Nothing goes on sale before an Admin has opened it. If something is missing, the seller hears exactly what to fix." },
  { title: "Reviews come from buyers", text: "Only an account with a paid order for a product can review it, once. Sellers cannot edit or hide what buyers write." },
  { title: "Creators are paid fairly", text: "Sellers keep 90% of each sale. The 10% commission is shown on every line of their sales report." },
];

export default function AboutPage() {
  return (
    <>
      <div className="shell section grid items-center gap-12 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <h1 className="heading">A small shop for well-made files</h1>
          <div className="mt-5 max-w-2xl space-y-4 text-pretty text-lg leading-relaxed">
            <p>
              Designers and developers build useful things every week: a template, a set of icons, a
              deck that finally looks right. Most of it stays on a hard drive.
            </p>
            <p>
              PixelMart gives those files a shelf. Creators publish what they made, and people with a
              deadline find something good, pay once and get on with their work.
            </p>
          </div>
          <Link href="/explore" className="btn btn-primary mt-8">
            Explore Products
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4" aria-hidden="true">
          <ArtTile kind="ebook" className="aspect-square" />
          <ArtTile kind="code" className="aspect-square" />
        </div>
      </div>
      <div className="border-t border-base-300 bg-base-100">
        <div className="shell section">
          <h2 className="heading">What we hold on to</h2>
          <ul className="mt-10 grid gap-10 lg:grid-cols-3">
            {principles.map((item) => (
              <li key={item.title}>
                <h3 className="text-xl font-bold">{item.title}</h3>
                <p className="muted mt-2 text-pretty leading-relaxed">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
