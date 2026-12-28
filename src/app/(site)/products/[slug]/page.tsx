import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { ProductOrder } from "@/components/product-order";
import { siteConfig } from "@/lib/config";
import { formatPrice } from "@/lib/products";
import { allProductIds, getProduct, getPublicSettings } from "@/server/catalog";
import { productQuestionLink } from "@/lib/whatsapp";

type Props = { params: Promise<{ slug: string }> };

/**
 * Product pages are built ahead of time (static), so they load instantly.
 * A product added later is built on its first visit, and every page is
 * refreshed when products change (cache tag) or after an hour.
 */
export async function generateStaticParams() {
  return (await allProductIds()).map((slug) => ({ slug }));
}

export const revalidate = 3600;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};
  const description =
    product.seoDescription ?? `${product.name} by Roven Collection. ${product.kind}. ${formatPrice(product.price)}. Cash on delivery across Pakistan.`;
  // An SEO title from the admin panel is used as written (no " | Roven Collection" added twice).
  const shareTitle = product.seoTitle ?? `${product.name} | Roven Collection`;
  // No product photo yet: share the site's default picture (src/app/opengraph-image.tsx).
  const shareImage = product.image ?? "/opengraph-image";
  return {
    title: product.seoTitle ? { absolute: product.seoTitle } : product.name,
    description,
    alternates: { canonical: `/products/${product.id}` },
    openGraph: {
      type: "website",
      title: shareTitle,
      description,
      url: `/products/${product.id}`,
      images: [{ url: shareImage, alt: product.image ? `${product.name} watch` : "Roven Collection" }],
    },
    twitter: { card: "summary_large_image", title: shareTitle, description, images: [shareImage] },
  };
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();

  const specs = [
    ["Brand", "Roven Collection"],
    ["Model", `${product.name} (No. ${product.no})`],
    ["Style", product.kind],
    ["Payment", "Cash on delivery"],
    ["Delivery", "All across Pakistan"],
    ["Order confirmation", "By call or message before dispatch"],
  ];

  return (
    <div className="mx-auto max-w-[1280px] px-6 pt-7 sm:px-10">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.seoDescription ?? product.description ?? `${product.name} watch. ${product.kind}.`,
        sku: product.id,
        ...(product.images.length > 0 && { image: product.images.map((im) => new URL(im.url, siteConfig.url).toString()) }),
        brand: { "@type": "Brand", name: siteConfig.name },
        ...(product.price !== null && {
          offers: {
            "@type": "Offer",
            url: `${siteConfig.url}/products/${product.id}`,
            priceCurrency: "PKR",
            price: product.price,
            availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
          },
        }),
      }} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${siteConfig.url}/` },
          { "@type": "ListItem", position: 2, name: "All watches", item: `${siteConfig.url}/products` },
          { "@type": "ListItem", position: 3, name: product.name, item: `${siteConfig.url}/products/${product.id}` },
        ],
      }} />
      <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2.5 text-[13px] text-[#848484]">
        <Link className="nl" href="/">Home</Link><span aria-hidden="true">/</span><Link className="nl" href="/products">All watches</Link><span aria-hidden="true">/</span><span aria-current="page" className="text-umber">{product.name}</span>
      </nav>

      <ProductOrder product={product} questionLink={productQuestionLink(product.name)} deliveryNote={(await getPublicSettings()).delivery_note} />

      <section className="mt-20 flex flex-wrap gap-10">
        <div data-reveal className="min-w-0 flex-[2_1_520px]">
          <h2 className="font-serif text-4xl">Product <span className="italic text-steel">details</span></h2>
          <table className="mt-5 w-full border-collapse text-sm">
            <tbody>
              {specs.map(([k, v]) => (
                <tr key={k} className="border-t border-line"><th scope="row" className="w-2/5 py-3.5 text-left font-medium text-[#848484]">{k}</th><td className="py-3.5">{v}</td></tr>
              ))}
              <tr className="border-t border-line"><td colSpan={2} /></tr>
            </tbody>
          </table>
        </div>
        <div data-reveal className="flex min-w-0 flex-[1_1_320px] flex-col gap-5">
          <div className="rounded-2xl bg-card p-6"><h3 className="font-serif text-2xl">How ordering works</h3><p className="mt-2.5 text-sm leading-7 text-mute">Fill in the order form. We call or message you to confirm. Your watch is delivered and you pay cash on arrival.</p></div>
          <div className="rounded-2xl bg-ink p-6 text-cream"><h3 className="font-serif text-2xl text-silver">Good to know</h3><p className="mt-2.5 text-sm leading-7 text-[#c4c4c4]">Colours and strap details are confirmed when we contact you. See our <Link href="/delivery" className="underline">delivery</Link> page.</p></div>
        </div>
      </section>
    </div>
  );
}
