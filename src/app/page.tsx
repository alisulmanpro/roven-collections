import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoryGrid } from "@/components/category-grid";
import { FeaturedHeading, FeaturedList } from "@/components/featured-picks";
import { HeroCarousel } from "@/components/hero-carousel";
import { JsonLd } from "@/components/json-ld";
import { ProductGrid } from "@/components/product-grid";
import { PromoBanner } from "@/components/promo-banner";
import { SectionHeading } from "@/components/section-heading";
import { FeaturedSkeleton, ProductGridSkeleton } from "@/components/skeletons";
import { TrustCards } from "@/components/trust-cards";
import { siteConfig } from "@/lib/config";

export const metadata: Metadata = {
  title: { absolute: "Roven Collection | Watches with cash on delivery in Pakistan" },
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "Organization", "@id": `${siteConfig.url}/#org`, name: siteConfig.name, url: siteConfig.url, logo: `${siteConfig.url}/brand/roven-mark.png`, areaServed: "PK" },
          { "@type": "WebSite", "@id": `${siteConfig.url}/#site`, url: siteConfig.url, name: siteConfig.name, publisher: { "@id": `${siteConfig.url}/#org` }, potentialAction: { "@type": "SearchAction", target: `${siteConfig.url}/products?q={search_term_string}`, "query-input": "required name=search_term_string" } },
        ],
      }} />
      <HeroCarousel />
      <TrustCards />
      <CategoryGrid />

      <section id="featured" aria-label="Featured picks" className="mx-auto max-w-[1280px] scroll-mt-6 px-6 pt-24 sm:px-10">
        <FeaturedHeading />
        <Suspense fallback={<div className="mt-9"><FeaturedSkeleton /></div>}>
          <FeaturedList />
        </Suspense>
      </section>

      <PromoBanner />

      <section id="all" aria-label="All products" className="mx-auto max-w-[1280px] scroll-mt-6 px-6 pt-24 sm:px-10">
        <SectionHeading eyebrow="THE CATALOGUE" first="All" accent="products" />
        <div className="mt-9">
          <Suspense fallback={<ProductGridSkeleton />}>
            <ProductGrid />
          </Suspense>
        </div>
      </section>
    </>
  );
}
