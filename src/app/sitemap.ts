import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config";
import { categories } from "@/lib/products";
import { allProductIds } from "@/server/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const ids = await allProductIds();
  const url = (path: string) => `${siteConfig.url}${path}`;
  return [
    { url: url("/"), lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: url("/products"), lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    ...categories.map((c) => ({ url: url(`/products?category=${c.id}`), lastModified: now, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...ids.map((id) => ({ url: url(`/products/${id}`), lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 })),
    { url: url("/about"), lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: url("/contact"), lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: url("/delivery"), lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: url("/faq"), lastModified: now, changeFrequency: "monthly", priority: 0.5 },
    { url: url("/track"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: url("/privacy-policy"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: url("/terms"), lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ];
}
