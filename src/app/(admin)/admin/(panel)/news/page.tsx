import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { NewsPanel } from "@/components/admin/news/news-panel";
import { PageHeader } from "@/components/admin/ui";
import { db } from "@/lib/db";
import { listNews, NEWS_MAX_ITEMS, NEWS_MAX_LETTERS } from "@/server/admin-news";
import { getSessionUser } from "@/server/auth";

export const metadata: Metadata = { title: "News" };
export const dynamic = "force-dynamic";

export default async function NewsPage() {
  const user = (await getSessionUser())!;
  if (user.role !== "admin") notFound();
  const [items, speed, products] = await Promise.all([
    listNews(),
    db().setting.findUnique({ where: { key: "news_speed" } }),
    db().product.findMany({ where: { active: true }, orderBy: { id: "asc" }, select: { slug: true, name: true } }),
  ]);
  const links = [{ value: "/products", label: "All products" }, ...products.map((p) => ({ value: `/products/${p.slug}`, label: p.name }))];
  return (
    <>
      <PageHeader title="News" subtitle="Scrolling news bar at the top of the website" />
      <NewsPanel items={items.map((n) => ({ ...n, endsAt: n.endsAt ? n.endsAt.toISOString() : null }))} speed={speed?.value ?? "normal"} links={links} max={NEWS_MAX_ITEMS} maxLetters={NEWS_MAX_LETTERS} />
    </>
  );
}
