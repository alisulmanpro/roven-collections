import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SeoPanel } from "@/components/admin/seo/seo-panel";
import { PageHeader } from "@/components/admin/ui";
import { siteConfig } from "@/lib/config";
import { getSeoPages, listSeoProducts } from "@/server/admin-seo";
import { getSessionUser } from "@/server/auth";

export const metadata: Metadata = { title: "SEO" };
export const dynamic = "force-dynamic";

export default async function SeoPage() {
  const user = (await getSessionUser())!;
  if (user.role !== "admin" && user.role !== "seo") notFound();
  const [pages, products] = await Promise.all([getSeoPages(), listSeoProducts()]);
  return (
    <>
      <PageHeader title="SEO" subtitle="How the shop looks on Google and when links are shared" />
      <SeoPanel pages={pages} products={products} siteUrl={siteConfig.url} />
    </>
  );
}
