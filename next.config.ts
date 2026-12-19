import type { NextConfig } from "next";

// Product photos are uploaded to Supabase Storage and shown with next/image.
const supabaseUrl = process.env.NEXT_PUBLIC_ROVEN_SUPABASE_URL;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: supabaseUrl
      ? [{ protocol: "https", hostname: new URL(supabaseUrl).hostname, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
  async redirects() {
    return [{ source: "/delivery-and-returns", destination: "/delivery", permanent: true }];
  },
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
