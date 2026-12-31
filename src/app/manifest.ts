import type { MetadataRoute } from "next";

/** Lets a phone add PixelMart to its home screen and open it without the browser bars. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PixelMart",
    short_name: "PixelMart",
    description: "Digital products from independent creators",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f4ec",
    theme_color: "#15482f",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
