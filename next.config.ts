import type { NextConfig } from "next";

/**
 * Fully static site: `next build` writes plain HTML/CSS/JS to `out/`.
 * Cloudflare serves those files directly, so no server code runs per page
 * (this avoids Worker CPU limit errors, Error 1102, on the free plan).
 * Dynamic work (the order form) goes to the small API in `worker/index.ts`.
 */
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
