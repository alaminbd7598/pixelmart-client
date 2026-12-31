import type { NextConfig } from "next";

const apiUrl = (process.env.API_URL ?? "http://localhost:5000").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  images: {
    // Sellers can paste an image link from any host, so images are shown as they are.
    unoptimized: true,
  },
  /**
   * The browser calls /api/v1 on this site and Next.js forwards it to the Express server.
   * Both share one origin that way, so there is no CORS request to go wrong.
   */
  async rewrites() {
    return [{ source: "/api/v1/:path*", destination: `${apiUrl}/api/v1/:path*` }];
  },
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
};

export default nextConfig;
