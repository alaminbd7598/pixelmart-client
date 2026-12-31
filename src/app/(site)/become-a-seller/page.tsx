import type { Metadata } from "next";
import Link from "next/link";
import { SellerApplicationPanel } from "@/components/product/seller-application";
import { loginUrl } from "@/lib/format";
import { optional } from "@/lib/server-api";
import { getSession } from "@/lib/session";
import type { Category } from "@/lib/types";

export const metadata: Metadata = { title: "Become a Seller" };

const points = [
  { title: "You keep 90%", text: "PixelMart takes 10% of a successful sale. Listing products is free." },
  { title: "Your files stay private", text: "Files are kept in private storage. Only paying buyers get a download link." },
  { title: "Every product is checked", text: "An Admin reviews each product before it goes live, and tells you what to fix if needed." },
];

export default async function BecomeSellerPage() {
  const [session, categories] = await Promise.all([getSession(), optional<Category[]>("/categories", [])]);
  return (
    <div className="shell section grid gap-12 lg:grid-cols-[1fr_1.2fr]">
      <div>
        <h1 className="heading">Become a Seller</h1>
        <p className="muted mt-4 text-pretty text-lg leading-relaxed">
          Tell us about your store. An Admin reads every application, and your account turns into a
          Seller account as soon as it is approved.
        </p>
        <ul className="mt-10 space-y-7">
          {points.map((point) => (
            <li key={point.title} className="border-l-4 border-accent pl-5">
              <h2 className="text-lg font-semibold">{point.title}</h2>
              <p className="muted mt-1 text-pretty leading-relaxed">{point.text}</p>
            </li>
          ))}
        </ul>
      </div>
      {session ? (
        <SellerApplicationPanel role={session.user.role} categories={categories.map((item) => item.name)} />
      ) : (
        <div className="panel self-start p-8">
          <h2 className="text-xl font-bold">Login to apply</h2>
          <p className="muted mt-2 text-pretty leading-relaxed">
            An application belongs to an account, so you can come back and check its status.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href={loginUrl("/become-a-seller")} className="btn btn-accent">
              Login
            </Link>
            <Link href="/register?next=%2Fbecome-a-seller" className="btn btn-outline">
              Create an account
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
