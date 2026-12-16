import "server-only";
import type { OrderStatus, Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { audit } from "./audit";
import { ApiError, err } from "./api/errors";
import { refresh } from "./catalog";
import { orderNo, parseOrderNo } from "./orders";
import type { SessionUser } from "./auth";

/** Allowed status moves. Cancelled and returned are final. */
export const NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {
  new: ["confirmed", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered", "returned"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

/** Stock is taken from the shelf when an order is confirmed, and given back if it is cancelled or returned. */
const holdsStock = (s: OrderStatus) => s === "confirmed" || s === "shipped" || s === "delivered";

/** Accepts RC-1001 or the plain number id. */
export function resolveOrderId(param: string): number {
  const id = /^\d{1,9}$/.test(param) ? Number(param) : parseOrderNo(param);
  if (!id || id < 1) throw err.notFound("Order not found.");
  return id;
}

// ---- Hiding private details from the developer role ---------------------------------

export const maskPhone = (p: string) => (p.length > 6 ? `${p.slice(0, 4)}${"*".repeat(p.length - 6)}${p.slice(-2)}` : "******");
const hidden = "(hidden)";

/** Developers see that an order exists, not who the customer is or where they live. */
export function privacy<T extends { name?: string; phone?: string; address?: string; mapsLink?: string | null; lat?: number | null; lng?: number | null }>(
  user: SessionUser | null,
  v: T,
): T {
  if (user?.role !== "developer") return v;
  return {
    ...v,
    ...(v.name !== undefined && { name: hidden }),
    ...(v.phone !== undefined && { phone: maskPhone(v.phone) }),
    ...(v.address !== undefined && { address: hidden }),
    ...("mapsLink" in v && { mapsLink: null }),
    ...("lat" in v && { lat: null }),
    ...("lng" in v && { lng: null }),
  };
}

// ---- List -----------------------------------------------------------------------------

export type OrderListQuery = {
  status?: OrderStatus;
  city?: string;
  from?: Date;
  to?: Date;
  q?: string;
  isTest: "true" | "false" | "all";
  sort: "newest" | "oldest";
  limit: number;
  afterId?: number;
};

/** Search box: an order number (RC-1001), a phone number (4+ digits) or a name. */
export function searchFilter(text: string | undefined): Prisma.OrderWhereInput | null {
  const q = text?.trim();
  if (!q) return null;
  const asNo = parseOrderNo(q);
  const digits = q.replace(/\D/g, "");
  return {
    OR: [
      ...(asNo ? [{ id: asNo }] : []),
      ...(digits.length >= 4 ? [{ shipPhone: { contains: digits.replace(/^0/, "") } }] : []),
      { shipName: { contains: q, mode: "insensitive" as const } },
    ],
  };
}

export async function listOrders(f: OrderListQuery, user: SessionUser) {
  const and: Prisma.OrderWhereInput[] = [];
  if (f.status) and.push({ status: f.status });
  if (f.city) and.push({ shipCity: { contains: f.city, mode: "insensitive" } });
  if (f.from) and.push({ createdAt: { gte: f.from } });
  if (f.to) and.push({ createdAt: { lt: f.to } });
  if (f.isTest !== "all") and.push({ isTest: f.isTest === "true" });
  const found = searchFilter(f.q);
  if (found) and.push(found);
  if (f.afterId) and.push({ id: f.sort === "newest" ? { lt: f.afterId } : { gt: f.afterId } });

  const rows = await db().order.findMany({
    where: { AND: and },
    orderBy: { id: f.sort === "newest" ? "desc" : "asc" },
    take: f.limit + 1,
    select: {
      id: true, status: true, createdAt: true, shipName: true, shipPhone: true, shipCity: true,
      total: true, isTest: true, _count: { select: { items: true } },
    },
  });
  const page = rows.slice(0, f.limit);
  return {
    items: page.map((o) =>
      privacy(user, {
        id: o.id,
        orderNo: orderNo(o.id),
        status: o.status,
        createdAt: o.createdAt,
        name: o.shipName,
        phone: o.shipPhone,
        city: o.shipCity,
        total: o.total,
        itemCount: o._count.items,
        isTest: o.isTest,
      }),
    ),
    nextId: rows.length > f.limit ? page[page.length - 1].id : null,
  };
}

// ---- One order ------------------------------------------------------------------------

export async function getOrder(id: number, user: SessionUser) {
  const o = await db().order.findUnique({
    where: { id },
    include: {
      customer: { select: { id: true, name: true, phone: true, phoneVerified: true } },
      items: { orderBy: { id: "asc" } },
      history: { orderBy: { id: "asc" } },
    },
  });
  if (!o) throw err.notFound("Order not found.");
  return {
    id: o.id,
    orderNo: orderNo(o.id),
    status: o.status,
    nextStatuses: NEXT_STATUS[o.status],
    isTest: o.isTest,
    createdAt: o.createdAt,
    updatedAt: o.updatedAt,
    customer: privacy(user, { id: o.customer.id, name: o.customer.name, phone: o.customer.phone, phoneVerified: o.customer.phoneVerified }),
    ship: privacy(user, {
      name: o.shipName, phone: o.shipPhone, city: o.shipCity, address: o.shipAddress,
      lat: o.shipLat, lng: o.shipLng, mapsLink: o.mapsLink,
    }),
    subtotal: o.subtotal,
    deliveryCharge: o.deliveryCharge,
    total: o.total,
    courier: o.courier,
    trackingNo: o.trackingNo,
    adminNote: o.adminNote,
    items: o.items.map((i) => ({
      id: i.id, productId: i.productId, name: i.productName, colour: i.colour, qty: i.qty, unitPrice: i.unitPrice, unitCost: i.unitCost,
    })),
    history: o.history.map((h) => ({ id: h.id, from: h.fromStatus, to: h.toStatus, by: h.changedBy, note: h.note, at: h.createdAt })),
  };
}

export async function getHistory(id: number) {
  const o = await db().order.findUnique({ where: { id }, select: { id: true } });
  if (!o) throw err.notFound("Order not found.");
  const rows = await db().orderHistory.findMany({ where: { orderId: id }, orderBy: { id: "asc" } });
  return rows.map((h) => ({ id: h.id, from: h.fromStatus, to: h.toStatus, by: h.changedBy, note: h.note, at: h.createdAt }));
}

// ---- Change an order ----------------------------------------------------------------

export type OrderPatch = {
  status?: OrderStatus;
  /** Written in the history row of a status change. */
  note?: string;
  deliveryCharge?: number | null;
  courier?: string | null;
  trackingNo?: string | null;
  adminNote?: string | null;
  shipName?: string;
  shipPhone?: string;
  shipCity?: string;
  shipAddress?: string;
};

/**
 * Changes one order in one transaction: fields, status (with the allowed-move
 * rule), stock, history row. Safe if two admins act at once: the update only
 * applies if the status is still what we read.
 */
export async function changeOrder(id: number, patch: OrderPatch, user: SessionUser): Promise<{ stockChanged: boolean }> {
  let stockChanged = false;
  await db().$transaction(async (tx) => {
    const cur = await tx.order.findUnique({ where: { id }, include: { items: true } });
    if (!cur) throw err.notFound("Order not found.");

    const data: Prisma.OrderUpdateManyMutationInput = {};
    if (patch.shipName !== undefined) data.shipName = patch.shipName;
    if (patch.shipPhone !== undefined) data.shipPhone = patch.shipPhone;
    if (patch.shipCity !== undefined) data.shipCity = patch.shipCity;
    if (patch.shipAddress !== undefined) data.shipAddress = patch.shipAddress;
    if (patch.courier !== undefined) data.courier = patch.courier;
    if (patch.trackingNo !== undefined) data.trackingNo = patch.trackingNo;
    if (patch.adminNote !== undefined) data.adminNote = patch.adminNote;
    if (patch.deliveryCharge !== undefined) {
      data.deliveryCharge = patch.deliveryCharge;
      // Price on request orders have no total until the price is agreed.
      data.total = cur.total === null ? null : cur.subtotal + (patch.deliveryCharge ?? 0);
    }

    const changing = patch.status !== undefined && patch.status !== cur.status;
    if (changing) {
      const to = patch.status!;
      if (!NEXT_STATUS[cur.status].includes(to)) {
        throw new ApiError(409, "invalid_transition", `An order that is ${cur.status} cannot become ${to}.`);
      }
      data.status = to;
      if (!holdsStock(cur.status) && holdsStock(to)) {
        for (const item of cur.items) {
          if (!item.productId) continue;
          const row = await tx.productColour.findUnique({ where: { productId_name: { productId: item.productId, name: item.colour } } });
          if (!row) continue; // stock is not tracked for this colour
          const r = await tx.productColour.updateMany({
            where: { id: row.id, stock: { gte: item.qty } },
            data: { stock: { decrement: item.qty } },
          });
          if (r.count === 0) throw err.conflict(`Not enough stock of ${item.productName} (${item.colour}).`, "out_of_stock");
          stockChanged = true;
        }
      } else if (holdsStock(cur.status) && !holdsStock(to)) {
        for (const item of cur.items) {
          if (!item.productId) continue;
          const r = await tx.productColour.updateMany({
            where: { productId: item.productId, name: item.colour },
            data: { stock: { increment: item.qty } },
          });
          if (r.count > 0) stockChanged = true;
        }
      }
    }

    if (Object.keys(data).length === 0) return;
    const done = await tx.order.updateMany({ where: { id, status: cur.status }, data });
    if (done.count === 0) throw err.conflict("This order was changed by someone else. Reload and try again.", "changed_elsewhere");

    if (changing) {
      await tx.orderHistory.create({
        data: { orderId: id, fromStatus: cur.status, toStatus: patch.status!, changedBy: user.id, note: patch.note ?? null },
      });
    }
    // The audit trail lists which fields changed, never the private values.
    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: changing ? "order.status" : "order.update",
        tableName: "orders",
        rowId: String(id),
        before: changing ? { status: cur.status } : undefined,
        after: { fields: Object.keys(patch).filter((k) => k !== "note"), ...(changing ? { status: patch.status } : {}) },
      },
    });
  });
  if (stockChanged) refresh("products");
  return { stockChanged };
}

/** Same status for many orders. Each one is its own transaction, so one bad order does not block the rest. */
export async function bulkStatus(ids: number[], status: OrderStatus, note: string | undefined, user: SessionUser) {
  const updated: number[] = [];
  const failed: { id: number; code: string; message: string }[] = [];
  for (const id of ids) {
    try {
      await changeOrder(id, { status, note }, user);
      updated.push(id);
    } catch (e) {
      if (e instanceof ApiError) failed.push({ id, code: e.code, message: e.message });
      else throw e;
    }
  }
  return { updated: updated.map(orderNo), failed: failed.map((f) => ({ ...f, orderNo: orderNo(f.id) })) };
}

/** Real orders are cancelled, never deleted. Only test orders can be removed. */
export async function deleteTestOrder(id: number, user: SessionUser) {
  const o = await db().order.findUnique({ where: { id }, select: { id: true, isTest: true, status: true } });
  if (!o) throw err.notFound("Order not found.");
  if (!o.isTest) throw err.conflict("Only test orders can be deleted. Cancel a real order instead.", "not_a_test_order");
  await db().order.delete({ where: { id } });
  await audit({ userId: user.id, action: "order.delete_test", tableName: "orders", rowId: id });
}
