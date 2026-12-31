import type { Metadata } from "next";
import { ContactForm } from "@/components/layout/contact-form";
import { SocialIcon } from "@/components/ui/social-icons";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="shell section grid gap-12 lg:grid-cols-[1fr_1.2fr]">
      <div>
        <h1 className="heading">Contact us</h1>
        <p className="muted mt-4 text-pretty text-lg leading-relaxed">
          Questions about an order, a product or your store? Include the order number if you have
          one, so we can find it faster.
        </p>
        <dl className="mt-8 space-y-5">
          <div>
            <dt className="font-semibold">Email</dt>
            <dd>
              <a href={`mailto:${site.email}`} className="link">
                {site.email}
              </a>
            </dd>
          </div>
          <div>
            <dt className="font-semibold">Support hours</dt>
            <dd className="muted">{site.hours}</dd>
          </div>
          <div>
            <dt className="font-semibold">Social</dt>
            <dd className="mt-2 flex gap-2">
              {site.socials.map((social) => (
                <a key={social.name} href={social.href} target="_blank" rel="noreferrer" aria-label={`PixelMart on ${social.name}`} className="btn btn-outline btn-square">
                  <SocialIcon name={social.name} />
                </a>
              ))}
            </dd>
          </div>
        </dl>
      </div>
      <ContactForm />
    </div>
  );
}
