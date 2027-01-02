import type { Metadata } from "next";
import { getPublicSettings } from "@/server/catalog";
import { Suspense } from "react";
import { FilterToggle } from "@/components/filter-toggle";
import { CategoryGrid } from "@/components/category-grid";
import { Hero } from "@/components/hero";
import { JsonLd } from "@/components/json-ld";
import { ProductGrid } from "@/components/product-grid";
import { PromoBanner } from "@/components/promo-banner";
import { SectionHeading } from "@/components/section-heading";
import { ProductGridSkeleton } from "@/components/skeletons";
import { TrustCards } from "@/components/trust-cards";
import { categories } from "@/lib/products";
import { siteConfig } from "@/lib/config";
import { SEO_PAGE_KEYS } from "@/lib/seo";
import Link from "next/link";

/** Home page title and description: the SEO panel's text when filled in, otherwise the defaults. */
export async function generateMetadata(): Promise<Metadata> {
  const s = await getPublicSettings();
  const title = s[SEO_PAGE_KEYS.homeTitle] || "Roven Collection | Watches with cash on delivery in Pakistan";
  const description = s[SEO_PAGE_KEYS.homeDescription] || undefined;
  return {
    title: { absolute: title },
    ...(description && { description }),
    alternates: { canonical: "/" },
    // Google Search Console checks the home page for this tag.
    ...(s[SEO_PAGE_KEYS.googleVerification] && { verification: { google: s[SEO_PAGE_KEYS.googleVerification] } }),
    openGraph: { type: "website", siteName: siteConfig.name, locale: "en_PK", title, description: description ?? siteConfig.description, url: "/" },
  };
}

type Props = { searchParams: Promise<{ page?: string }> };

/** Home reads ?page= for the page numbers under All watches. The watches themselves come from the cached backend query. */
export default async function Home({ searchParams }: Props) {
  const n = Number((await searchParams).page);
  const page = Number.isInteger(n) && n >= 1 && n <= 500 ? n : 1;
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "Organization", "@id": `${siteConfig.url}/#org`, name: siteConfig.name, url: siteConfig.url, logo: `${siteConfig.url}/brand/roven-mark.png`, areaServed: "PK" },
          { "@type": "WebSite", "@id": `${siteConfig.url}/#site`, url: siteConfig.url, name: siteConfig.name, publisher: { "@id": `${siteConfig.url}/#org` }, potentialAction: { "@type": "SearchAction", target: `${siteConfig.url}/products?q={search_term_string}`, "query-input": "required name=search_term_string" } },
        ],
      }} />
      <Hero />
      <TrustCards />
      <CategoryGrid />

      <section id="all" aria-label="All watches" className="mx-auto max-w-[1280px] scroll-mt-24 px-6 pt-24 sm:px-10">
        <div className="flex flex-wrap items-end justify-between gap-x-5">
          <SectionHeading eyebrow="The catalogue" first="All" accent="watches" />
          <FilterToggle>
            <div className="flex flex-wrap gap-2.5" role="group" aria-label="Filter by category">
              <Link href="/products" className="rounded-full border border-ink bg-ink px-5 py-2.5 text-xs font-semibold tracking-[.16em] text-white">ALL</Link>
              {categories.map((c) => (
                <Link key={c.id} href={`/products?category=${c.id}`} className="rounded-full border border-[#d1d1d1] bg-white px-5 py-2.5 text-xs font-semibold tracking-[.16em] uppercase transition hover:border-ink">{c.name}</Link>
              ))}
            </div>
          </FilterToggle>
        </div>
        <div className="mt-9">
          <Suspense key={page} fallback={<ProductGridSkeleton />}>
            <ProductGrid query={{ sort: "no" }} page={page} pageHref={(p) => (p > 1 ? `/?page=${p}#all` : "/#all")} />
          </Suspense>
        </div>
      </section>

      <PromoBanner />
    </>
  );
}
