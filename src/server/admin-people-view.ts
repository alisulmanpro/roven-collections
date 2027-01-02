import "server-only";
import { db } from "@/lib/db";
import { privacy } from "./admin-orders";
import type { SessionUser } from "./auth";
import { ALERT_KEYS, parseAlertNumbers, webhookConfig, whatsappConfigured } from "./notify/whatsapp";

export type CustomerRow = {
  id: number;
  name: string;
  phone: string;
  orders: number;
  spent: number;
  last: string | null;
  open: number;
};

/** Customers with what they bought. Test orders are left out, cancelled and returned orders do not count as spent. */
export async function getCustomerRows(user: SessionUser): Promise<CustomerRow[]> {
  const rows = await db().customer.findMany({
    where: { erased: false },
    orderBy: { id: "desc" },
    take: 1000,
    select: { id: true, name: true, phone: true, orders: { where: { isTest: false }, select: { status: true, total: true, subtotal: true, createdAt: true } } },
  });
  return rows.map((c) => {
    const kept = c.orders.filter((o) => o.status !== "cancelled" && o.status !== "returned");
    const last = c.orders.reduce<Date | null>((a, o) => (!a || o.createdAt > a ? o.createdAt : a), null);
    return privacy(user, {
      id: c.id,
      name: c.name,
      phone: c.phone,
      orders: c.orders.length,
      spent: kept.reduce((a, o) => a + (o.total ?? o.subtotal), 0),
      last: last ? last.toISOString() : null,
      open: c.orders.filter((o) => o.status === "new" || o.status === "confirmed" || o.status === "shipped").length,
    });
  });
}

export async function getSettingsView() {
  const [settings, cats] = await Promise.all([
    db().setting.findMany({ where: { key: { in: ["announcement", "delivery_note", ALERT_KEYS.on, ALERT_KEYS.numbers] } } }),
    db().category.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, name: true, slug: true, _count: { select: { products: true } } } }),
  ]);
  const get = (k: string) => settings.find((s) => s.key === k)?.value ?? "";
  return {
    announcement: get("announcement"),
    deliveryNote: get("delivery_note"),
    categories: cats.map((c) => ({ id: c.id, name: c.name, slug: c.slug, products: c._count.products })),
    alerts: { on: get(ALERT_KEYS.on) === "on", numbers: parseAlertNumbers(get(ALERT_KEYS.numbers)), configured: whatsappConfigured(), webhook: webhookConfig() !== null },
  };
}
