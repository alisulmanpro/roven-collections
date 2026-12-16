import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/products/product-form";
import { PageHeader, btnCls } from "@/components/admin/ui";
import Link from "next/link";
import { getCategoryOptions } from "@/server/admin-products-view";
import { getSessionUser } from "@/server/auth";

export const metadata: Metadata = { title: "New product" };
export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const user = (await getSessionUser())!;
  if (user.role !== "admin") notFound();
  const categories = await getCategoryOptions();
  return (
    <>
      <PageHeader
        title="New product"
        subtitle="Fill in the details. The card on the right shows how it will look on the website."
        actions={<Link href="/admin/products" className={btnCls}>Back to products</Link>}
      />
      <ProductForm mode="new" categories={categories} role="admin" />
    </>
  );
}
