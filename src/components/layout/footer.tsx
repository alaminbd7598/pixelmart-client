import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { SocialIcon } from "@/components/ui/social-icons";
import { site } from "@/lib/site";

const columns = [
  {
    title: "Marketplace",
    links: [
      { href: "/", label: "Home" },
      { href: "/explore", label: "Explore Products" },
      { href: "/explore?sort=popular", label: "Best sellers" },
      { href: "/become-a-seller", label: "Become a Seller" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms & Conditions" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="site-footer mt-auto bg-neutral text-neutral-content">
      <div className="shell grid grid-cols-2 gap-x-6 gap-y-8 py-9 sm:gap-10 sm:py-14 lg:grid-cols-[2fr_1fr_1fr_1.4fr]">
        <div className="max-sm:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-xs text-pretty leading-relaxed text-neutral-content/80">
            A marketplace for templates, UI kits, code, graphics, e-books and slides, sold by the
            people who made them.
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <h2 className="text-base font-semibold tracking-normal">{column.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-neutral-content/80 hover:text-white hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className="max-sm:col-span-2">
          <h2 className="text-base font-semibold tracking-normal">Contact</h2>
          <p className="mt-4">
            <a href={`mailto:${site.email}`} className="underline underline-offset-4 hover:text-white">
              {site.email}
            </a>
          </p>
          <p className="mt-2 text-neutral-content/80">{site.hours}</p>
          <ul className="mt-5 flex gap-2">
            {site.socials.map((social) => (
              <li key={social.name}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`PixelMart on ${social.name}`}
                  className="grid size-10 place-items-center rounded-field border border-neutral-content/25 transition-colors hover:bg-neutral-content hover:text-neutral"
                >
                  <SocialIcon name={social.name} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-neutral-content/15">
        <p className="shell py-5 text-sm text-neutral-content/80">
          © {new Date().getFullYear()} PixelMart. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
