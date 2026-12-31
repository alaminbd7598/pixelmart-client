import type { Metadata } from "next";
import { Legal } from "@/components/layout/legal";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <Legal
      title="Privacy Policy"
      intro="This page explains which information PixelMart keeps about you, why, and what you can do about it."
      sections={[
        { title: "What we store", text: "Your name, email, profile photo, and the phone number and bio you choose to add. We also store your orders, downloads, reviews, wishlist and cart, and your store details if you sell. Passwords are stored only as a one-way hash." },
        { title: "Payments", text: "Card details are entered on Stripe's own page and never reach our servers. We keep the transaction ID, amount, status and time of the check, so we can help you with an order." },
        { title: "The AI finder", text: "The text you type into the AI finder is sent to Google's Gemini service together with public product details. Your name, email and orders are not sent. Please do not type personal information there." },
        { title: "What others can see", text: "Your name and photo appear next to reviews you write. Seller profiles show the store name, photo, bio, website and published products. Your email and phone number are visible only to you and to Admins." },
        { title: "Cookies", text: "We use one cookie to keep you logged in. The compare list is saved in your browser. We do not use advertising cookies." },
        { title: "Your choices", text: `You can change your profile at any time from your dashboard. To delete your account or ask what we store, write to ${site.email}.` },
      ]}
    />
  );
}
