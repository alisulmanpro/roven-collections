import "server-only";
import type { OrderStatus, Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import type { SessionUser } from "./auth";
import { NEXT_STATUS, getOrder, privacy, searchFilter } from "./admin-orders";
import { orderNo } from "./orders";

export const PAGE_SIZE = 20;
export const STATUSES: OrderStatus[] = ["new", "confirmed", "shipped", "delivered", "cancelled", "returned"];
export const parseStatus = (v: string | undefined): OrderStatus | undefined => STATUSES.find((s) => s === v);

export type OrderRow = {
  id: string; // RC-1001
  status: OrderStatus;
  createdAt: string;
  name: string;
  phone: string;
  address: string;
  product: string;
  colour: string;
  total: number;
  next: OrderStatus | null; // the forward step, if any
};

const FORWARD: Partial<Record<OrderStatus, OrderStatus>> = { new: "confirmed", confirmed: "shipped", shipped: "delivered" };

/** One page of the orders list, plus the counts for the status tabs. Test orders are left out. */
export async function getOrdersPage(opts: { status?: OrderStatus; q?: string; page: number }, user: SessionUser) {
  const and: Prisma.OrderWhereInput[] = [{ isTest: false }];
  const found = searchFilter(opts.q);
  if (found) and.push(found);
  const withStatus = opts.status ? [...and, { status: opts.status }] : and;

  const [rows, total, groups] = await Promise.all([
    db().order.findMany({
      where: { AND: withStatus },
      orderBy: { id: "desc" },
      skip: (opts.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true, status: true, createdAt: true, shipName: true, shipPhone: true, shipAddress: true, shipCity: true, subtotal: true, total: true,
        items: { orderBy: { id: "asc" }, select: { productName: true, colour: true } },
      },
    }),
    db().order.count({ where: { AND: withStatus } }),
    db().order.groupBy({ by: ["status"], where: { AND: and }, _count: { _all: true } }),
  ]);

  const counts: Record<string, number> = { all: 0 };
  for (const g of groups) {
    counts[g.status] = g._count._all;
    counts.all += g._count._all;
  }

  const items: OrderRow[] = rows.map((o) => {
    const v = privacy(user, { name: o.shipName, phone: o.shipPhone, address: `${o.shipAddress}, ${o.shipCity}` });
    const first = o.items[0];
    return {
      id: orderNo(o.id),
      status: o.status,
      createdAt: o.createdAt.toISOString(),
      name: v.name,
      phone: v.phone,
      address: v.address,
      product: first ? first.productName + (o.items.length > 1 ? ` +${o.items.length - 1}` : "") : "-",
      colour: first?.colour ?? "",
      total: o.total ?? o.subtotal,
      next: FORWARD[o.status] ?? null,
    };
  });
  return { items, total, counts, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export type OrderDetail = {
  id: string;
  status: OrderStatus;
  createdAt: string;
  next: OrderStatus | null;
  canCancel: boolean;
  canReturn: boolean;
  customer: { name: string; phone: string; since: string; earlier: number };
  ship: { name: string; phone: string; city: string; address: string; mapsLink: string | null; hasGps: boolean };
  items: { id: number; name: string; colour: string; qty: number; unitPrice: number | null }[];
  subtotal: number;
  deliveryCharge: number | null;
  courier: string;
  trackingNo: string;
  adminNote: string;
  history: { id: number; to: OrderStatus; note: string | null; at: string; who: string }[];
};

/** Everything the order page shows. Developers get names, phones and addresses hidden. */
export async function getOrderDetail(id: number, user: SessionUser): Promise<OrderDetail> {
  const o = await getOrder(id, user);
  const customer = await db().customer.findUnique({ where: { id: o.customer.id }, select: { createdAt: true } });
  const earlier = await db().order.count({ where: { customerId: o.customer.id, isTest: false, id: { lt: id } } });
  const ids = [...new Set(o.history.map((h) => h.by).filter((x): x is string => !!x))];
  const people = ids.length ? await db().profile.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } }) : [];
  const who = new Map(people.map((p) => [p.id, p.name]));
  const next = NEXT_STATUS[o.status];
  return {
    id: o.orderNo,
    status: o.status,
    createdAt: o.createdAt.toISOString(),
    next: FORWARD[o.status] ?? null,
    canCancel: next.includes("cancelled"),
    canReturn: next.includes("returned"),
    customer: { name: o.customer.name, phone: o.customer.phone, since: (customer?.createdAt ?? o.createdAt).toISOString(), earlier },
    ship: { name: o.ship.name, phone: o.ship.phone, city: o.ship.city, address: o.ship.address, mapsLink: o.ship.mapsLink, hasGps: o.ship.lat !== null && o.ship.lng !== null },
    items: o.items.map((i) => ({ id: i.id, name: i.name, colour: i.colour, qty: i.qty, unitPrice: i.unitPrice })),
    subtotal: o.subtotal,
    deliveryCharge: o.deliveryCharge,
    courier: o.courier ?? "",
    trackingNo: o.trackingNo ?? "",
    adminNote: o.adminNote ?? "",
    history: [...o.history].reverse().map((h) => ({ id: h.id, to: h.to, note: h.note, at: h.at.toISOString(), who: h.by ? (who.get(h.by) ?? "Team") : "System" })),
  };
}
