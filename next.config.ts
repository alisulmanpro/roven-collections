import type { NextConfig } from "next";

// Product photos are uploaded to Supabase Storage and shown with next/image.
const supabaseUrl = process.env.NEXT_PUBLIC_ROVEN_SUPABASE_URL;
const supabaseOrigin = supabaseUrl ? new URL(supabaseUrl).origin : "";

/**
 * Content-Security-Policy, in report-only mode: the browser reports what it would block
 * (in the console) but blocks nothing yet. After a week with no surprises, rename the
 * header to "Content-Security-Policy" to enforce it.
 * 'unsafe-inline' for scripts is needed by Next.js's inline boot scripts without nonces.
 */
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com",
  "style-src 'self' 'unsafe-inline'",
  ["img-src 'self' data: blob:", supabaseOrigin].filter(Boolean).join(" "),
  "font-src 'self'",
  "media-src 'self'",
  ["connect-src 'self'", supabaseOrigin, "https://vitals.vercel-insights.com"].filter(Boolean).join(" "),
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const nextConfig: NextConfig = {
  images: {
    remotePatterns: supabaseUrl
      ? [{ protocol: "https", hostname: new URL(supabaseUrl).hostname, pathname: "/storage/v1/object/public/**" }]
      : [],
  },
  // Basic security headers for every page. A full Content-Security-Policy comes later,
  // after testing, because a wrong one can break the hero video, fonts or analytics.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(self), payment=()" },
          // No includeSubDomains: other subdomains (e.g. mail) may not all use HTTPS yet.
          { key: "Strict-Transport-Security", value: "max-age=31536000" },
          { key: "Content-Security-Policy-Report-Only", value: csp },
        ],
      },
      // The admin panel and the API should never appear in search results.
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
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
