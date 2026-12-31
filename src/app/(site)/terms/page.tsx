import type { Metadata } from "next";
import { Legal } from "@/components/layout/legal";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <Legal
      title="Terms & Conditions"
      intro="By creating an account or buying a product on PixelMart, you agree to these terms."
      sections={[
        { title: "Your account", text: "Keep your password to yourself and use correct details. You are responsible for what happens in your account. We can block an account that breaks these terms, which stops its buying and selling." },
        { title: "Buying", text: "You pay once for each product. After the payment is confirmed you can download the file from your dashboard. You may use it in your own and your clients' projects, but you may not resell or share the file itself." },
        { title: "Refunds", text: "Digital files cannot be returned, so please check the description, preview and file type first. If a file is damaged or very different from its description, contact us within 14 days." },
        { title: "Selling", text: "You may only sell work that you made or have the right to sell. Every product is reviewed before it goes live. PixelMart keeps 10% of each successful sale and the seller earns 90%." },
        { title: "Reviews", text: "Write about your own experience with the product. We remove reviews that contain insults, spam or private information, and record the reason." },
        { title: "Changes", text: "We may update these terms. The date at the top shows the latest version, and important changes are announced on this site." },
      ]}
    />
  );
}
