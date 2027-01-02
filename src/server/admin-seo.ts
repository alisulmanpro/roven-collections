import "server-only";
import { db } from "@/lib/db";
import { SEO_PAGE_KEYS } from "@/lib/seo";
import { saveSetting } from "./admin-catalog";
import type { SessionUser } from "./auth";

export type SeoPages = { [K in keyof typeof SEO_PAGE_KEYS]: string };
export type SeoProductRow = { id: number; slug: string; name: string; active: boolean; seoTitle: string | null; seoDescription: string | null };

export async function getSeoPages(): Promise<SeoPages> {
  const rows = await db().setting.findMany({ where: { key: { in: Object.values(SEO_PAGE_KEYS) } } });
  const get = (k: string) => rows.find((r) => r.key === k)?.value ?? "";
  return Object.fromEntries(Object.entries(SEO_PAGE_KEYS).map(([name, key]) => [name, get(key)])) as SeoPages;
}

export async function listSeoProducts(): Promise<SeoProductRow[]> {
  return db().product.findMany({
    orderBy: [{ active: "desc" }, { no: "asc" }, { id: "asc" }],
    select: { id: true, slug: true, name: true, active: true, seoTitle: true, seoDescription: true },
  });
}

/** Saves only the fields sent. An empty string clears a field (the site then uses its automatic text). */
export async function saveSeoPages(patch: Partial<SeoPages>, user: SessionUser): Promise<SeoPages> {
  for (const [name, value] of Object.entries(patch)) {
    if (value === undefined) continue;
    await saveSetting(SEO_PAGE_KEYS[name as keyof SeoPages], value.trim(), user);
  }
  return getSeoPages();
}
