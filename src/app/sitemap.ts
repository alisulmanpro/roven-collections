import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config";
import { allProductIds, categories } from "@/lib/products";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const url = (path: string) => `${siteConfig.url}${path}`;
  return [
    { url: url("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: url("/products"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    ...categories.map((c) => ({ url: url(`/products?category=${c.id}`), lastModified: now, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...allProductIds().map((id) => ({ url: url(`/products/${id}`), lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: url("/about"), lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: url("/contact"), lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: url("/delivery-and-returns"), lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: url("/privacy-policy"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: url("/terms"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];
}
