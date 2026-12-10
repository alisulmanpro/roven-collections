import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductsView } from "@/components/products-view";
import { ProductGridSkeleton } from "@/components/skeletons";
import { getProducts } from "@/lib/products";

export const metadata: Metadata = {
  title: "All watches",
  description: "Browse all Roven Collection watches. Order online and pay cash on delivery anywhere in Pakistan.",
  alternates: { canonical: "/products" },
};

/** Static page. Search and category filters run in the browser, so no server is needed. */
export default async function ProductsPage() {
  const products = await getProducts();
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1280px] px-6 py-14 sm:px-10"><div className="skel h-16 w-2/3 rounded-lg" /><div className="mt-10"><ProductGridSkeleton /></div></div>}>
      <ProductsView products={products} />
    </Suspense>
  );
}
