import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { audit } from "./audit";
import { privacy } from "./admin-orders";
import { err } from "./api/errors";
import { orderNo } from "./orders";
import type { SessionUser } from "./auth";

export type CustomerListQuery = {
  q?: string;
  verified?: boolean;
  sort: "newest" | "oldest";
  limit: number;
  afterId?: number;
};

export async function listCustomers(f: CustomerListQuery, user: SessionUser) {
  const and: Prisma.CustomerWhereInput[] = [{ erased: false }];
  if (f.verified !== undefined) and.push({ phoneVerified: f.verified });
  const q = f.q?.trim();
  if (q) {
    const digits = q.replace(/\D/g, "");
    and.push({
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        ...(digits.length >= 4 ? [{ phone: { contains: digits.replace(/^0/, "") } }] : []),
      ],
    });
  }
  if (f.afterId) and.push({ id: f.sort === "newest" ? { lt: f.afterId } : { gt: f.afterId } });

  const rows = await db().customer.findMany({
    where: { AND: and },
    orderBy: { id: f.sort === "newest" ? "desc" : "asc" },
    take: f.limit + 1,
    select: { id: true, name: true, phone: true, phoneVerified: true, createdAt: true, _count: { select: { orders: true } } },
  });
  const page = rows.slice(0, f.limit);
  return {
    items: page.map((c) =>
      privacy(user, { id: c.id, name: c.name, phone: c.phone, phoneVerified: c.phoneVerified, createdAt: c.createdAt, orderCount: c._count.orders }),
    ),
    nextId: rows.length > f.limit ? page[page.length - 1].id : null,
  };
}

export async function getCustomer(id: number, user: SessionUser) {
  const c = await db().customer.findUnique({
    where: { id },
    include: { orders: { orderBy: { id: "desc" }, select: { id: true, status: true, total: true, createdAt: true, isTest: true } } },
  });
  if (!c || c.erased) throw err.notFound("Customer not found.");
  return {
    ...privacy(user, { id: c.id, name: c.name, phone: c.phone, phoneVerified: c.phoneVerified, email: c.email, notes: c.notes, createdAt: c.createdAt }),
    orders: c.orders.map((o) => ({ id: o.id, orderNo: orderNo(o.id), status: o.status, total: o.total, createdAt: o.createdAt, isTest: o.isTest })),
  };
}

export async function updateCustomer(id: number, patch: { name?: string; email?: string | null; notes?: string | null }, user: SessionUser) {
  const c = await db().customer.findUnique({ where: { id }, select: { id: true, erased: true } });
  if (!c || c.erased) throw err.notFound("Customer not found.");
  await db().customer.update({ where: { id }, data: patch });
  await audit({ userId: user.id, action: "customer.update", tableName: "customers", rowId: id, after: { fields: Object.keys(patch) } });
}

/**
 * Privacy removal. Name, phone, email, notes, address and GPS point are wiped,
 * on the customer and on every order. Orders, items, totals and city stay, so
 * the books still add up. Not allowed while an order is still on its way.
 */
export async function eraseCustomer(id: number, user: SessionUser) {
  const c = await db().customer.findUnique({ where: { id }, select: { id: true, erased: true } });
  if (!c || c.erased) throw err.notFound("Customer not found.");
  const open = await db().order.count({ where: { customerId: id, status: { in: ["new", "confirmed", "shipped"] } } });
  if (open > 0) throw err.conflict("This customer has orders that are not finished yet.", "has_active_orders");

  await db().$transaction([
    db().order.updateMany({
      where: { customerId: id },
      data: { shipName: "Deleted customer", shipPhone: "", shipAddress: "", shipLat: null, shipLng: null, mapsLink: null },
    }),
    db().customer.update({
      where: { id },
      data: { name: "Deleted customer", phone: `erased-${id}`, email: null, notes: null, phoneVerified: false, erased: true },
    }),
  ]);
  await audit({ userId: user.id, action: "customer.erase", tableName: "customers", rowId: id });
}
