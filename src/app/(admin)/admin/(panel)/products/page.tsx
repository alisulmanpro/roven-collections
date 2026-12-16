import type { Metadata } from "next";
import { ProductsList } from "@/components/admin/products/products-list";
import { PageHeader } from "@/components/admin/ui";
import { getProductList } from "@/server/admin-products-view";
import { getSessionUser } from "@/server/auth";

export const metadata: Metadata = { title: "Products" };
export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const user = (await getSessionUser())!;
  const rows = await getProductList();
  return (
    <>
      <PageHeader title="Products" subtitle="Prices, photos, colours and stock" />
      <ProductsList rows={rows} canEdit={user.role === "admin"} />
    </>
  );
}
