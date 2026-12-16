import type { Metadata } from "next";
import { OrdersTable } from "@/components/admin/orders/orders-table";
import { PageHeader } from "@/components/admin/ui";
import { getOrdersPage, parseStatus } from "@/server/admin-orders-view";
import { getSessionUser } from "@/server/auth";

export const metadata: Metadata = { title: "Orders" };
export const dynamic = "force-dynamic";

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ status?: string; q?: string; page?: string }> }) {
  const sp = await searchParams;
  const user = (await getSessionUser())!;
  const status = parseStatus(sp.status);
  const q = (sp.q ?? "").slice(0, 40);
  const page = Math.max(1, Math.min(10_000, Number(sp.page) || 1));
  const data = await getOrdersPage({ status, q, page }, user);

  return (
    <>
      <PageHeader title="Orders" subtitle="Call, confirm and ship cash on delivery orders" />
      <OrdersTable rows={data.items} counts={data.counts} status={status} q={q} page={page} pages={data.pages} total={data.total} canEdit={user.role === "admin"} />
    </>
  );
}
