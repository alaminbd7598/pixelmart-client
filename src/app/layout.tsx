import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "PixelMart | Digital products from independent creators", template: "%s | PixelMart" },
  description:
    "Discover, buy and download website templates, UI kits, code, graphics, e-books and slides made by independent creators.",
};

export const viewport: Viewport = { themeColor: "#15482f", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="pixelmart">
      <body className="min-h-dvh">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
