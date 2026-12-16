import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderDetailView } from "@/components/admin/orders/order-detail";
import { PageHeader, btnCls } from "@/components/admin/ui";
import { fmtPk } from "@/lib/admin-format";
import { ApiError } from "@/server/api/errors";
import { resolveOrderId } from "@/server/admin-orders";
import { getOrderDetail } from "@/server/admin-orders-view";
import { getSessionUser } from "@/server/auth";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  return { title: `Order ${(await params).id.toUpperCase()}` };
}

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = (await getSessionUser())!;
  let order;
  try {
    order = await getOrderDetail(resolveOrderId(id), user);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) notFound();
    throw e;
  }
  return (
    <>
      <PageHeader
        title={`Order ${order.id}`}
        subtitle={`Placed ${fmtPk(order.createdAt)} · Cash on delivery`}
        actions={<Link href="/admin/orders" className={btnCls}>Back to orders</Link>}
      />
      <OrderDetailView o={order} canEdit={user.role === "admin"} canSeePrivate={user.role !== "developer"} />
    </>
  );
}
