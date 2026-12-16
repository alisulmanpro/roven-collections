import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductForm } from "@/components/admin/products/product-form";
import { PageHeader, btnCls } from "@/components/admin/ui";
import { ApiError } from "@/server/api/errors";
import { getCategoryOptions, getProduct } from "@/server/admin-products-view";
import { getSessionUser } from "@/server/auth";

export const metadata: Metadata = { title: "Edit product" };
export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const n = Number(id);
  if (!Number.isInteger(n) || n < 1) notFound();
  const user = (await getSessionUser())!;
  let product;
  try {
    product = await getProduct(n, user);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }
  const categories = await getCategoryOptions();
  return (
    <>
      <PageHeader
        title="Edit product"
        subtitle={`${product.name} · Changes show on the website straight away`}
        actions={<Link href="/admin/products" className={btnCls}>Back to products</Link>}
      />
      <ProductForm mode="edit" product={product} categories={categories} role={user.role} />
    </>
  );
}
