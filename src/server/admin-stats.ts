import "server-only";
import { db } from "@/lib/db";

export type RangeKey = "7" | "30" | "90";
export type RangeStats = {
  labels: string[];
  values: number[];
  revenue: number;
  orders: number;
  average: number;
  /** Change against the period before, in percent. null when there is nothing to compare. */
  revenueDelta: number | null;
  ordersDelta: number | null;
  averageDelta: number | null;
  note: string;
};
export type StatusRow = { status: string; count: number };
export type LatestOrder = { id: string; date: string; name: string; product: string; total: number; status: string };
export type LowStock = { name: string; colour: string; left: number };
export type DashboardData = {
  ranges: Record<RangeKey, RangeStats>;
  waiting: number;
  statuses: StatusRow[];
  perDay: { day: string; count: number }[];
  best: { name: string; sold: number }[];
  latest: LatestOrder[];
  low: LowStock[];
};

const DAY = 864e5;
const PK = 5 * 36e5; // Pakistan time is UTC+5
const key = (t: number) => new Date(t + PK).toISOString().slice(0, 10);
const label = (k: string) =>
  new Date(`${k}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const SKIP = new Set(["cancelled", "returned"]);
const pct = (cur: number, prev: number) => (prev > 0 ? Math.round(((cur - prev) / prev) * 100) : null);

/** Everything the dashboard shows, read straight from the database. Test orders are left out. */
export async function getDashboardData(): Promise<DashboardData> {
  const now = Date.now();
  const t0 = Date.parse(`${key(now)}T00:00:00Z`); // today, 00:00 Pakistan time, as a UTC clock
  const since = new Date(t0 - 179 * DAY - PK);

  const [orders, waiting, colours] = await Promise.all([
    db().order.findMany({
      where: { isTest: false, createdAt: { gte: since } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true, status: true, subtotal: true, total: true, createdAt: true, shipName: true,
        items: { select: { productName: true, qty: true } },
      },
    }),
    db().order.count({ where: { isTest: false, status: "new" } }),
    db().productColour.findMany({
      where: { stock: { lte: 3 }, product: { active: true } },
      orderBy: [{ stock: "asc" }, { id: "asc" }],
      take: 6,
      select: { name: true, stock: true, product: { select: { name: true } } },
    }),
  ]);

  const amount = (o: { total: number | null; subtotal: number }) => o.total ?? o.subtotal;
  // t0 is already a Pakistan-clock value, so dates are read from it directly.
  const dk = (offset: number) => new Date(t0 - offset * DAY).toISOString().slice(0, 10);

  const sales = new Map<string, number>();
  const count = new Map<string, number>();
  const delivered = new Map<string, number>();
  for (const o of orders) {
    const k = key(+o.createdAt);
    if (!SKIP.has(o.status)) {
      sales.set(k, (sales.get(k) ?? 0) + amount(o));
      count.set(k, (count.get(k) ?? 0) + 1);
    }
    if (o.status === "delivered") delivered.set(k, (delivered.get(k) ?? 0) + amount(o));
  }
  const sum = (m: Map<string, number>, from: number, to: number) => {
    let s = 0;
    for (let i = from; i < to; i++) s += m.get(dk(i)) ?? 0;
    return s;
  };

  const ranges = {} as Record<RangeKey, RangeStats>;
  for (const r of [7, 30, 90]) {
    const labels: string[] = [];
    const values: number[] = [];
    if (r === 90) {
      for (let b = 17; b >= 0; b--) {
        labels.push(label(dk(b * 5 + 4)));
        values.push(sum(sales, b * 5, b * 5 + 5));
      }
    } else {
      for (let i = r - 1; i >= 0; i--) {
        labels.push(label(dk(i)));
        values.push(sales.get(dk(i)) ?? 0);
      }
    }
    const revenue = sum(delivered, 0, r);
    const orderCount = sum(count, 0, r);
    const sold = sum(sales, 0, r);
    const average = orderCount ? Math.round(sold / orderCount) : 0;
    const pRevenue = sum(delivered, r, 2 * r);
    const pOrders = sum(count, r, 2 * r);
    const pAverage = pOrders ? Math.round(sum(sales, r, 2 * r) / pOrders) : 0;
    ranges[String(r) as RangeKey] = {
      labels, values, revenue, orders: orderCount, average,
      revenueDelta: pct(revenue, pRevenue), ordersDelta: pct(orderCount, pOrders), averageDelta: pct(average, pAverage),
      note: `Last ${r} days`,
    };
  }

  const cut30 = t0 - 29 * DAY - PK;
  const recent = orders.filter((o) => +o.createdAt >= cut30);
  const statusCount = new Map<string, number>();
  const sold = new Map<string, number>();
  for (const o of recent) {
    statusCount.set(o.status, (statusCount.get(o.status) ?? 0) + 1);
    if (SKIP.has(o.status)) continue;
    for (const it of o.items) sold.set(it.productName, (sold.get(it.productName) ?? 0) + it.qty);
  }
  const statuses = ["new", "confirmed", "shipped", "delivered", "cancelled", "returned"]
    .map((s) => ({ status: s, count: statusCount.get(s) ?? 0 }))
    .filter((s) => s.count > 0);

  const perDay = Array.from({ length: 14 }, (_, i) => {
    const k = dk(13 - i);
    return { day: String(Number(k.slice(8))), count: count.get(k) ?? 0 };
  });

  const best = [...sold.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([name, n]) => ({ name, sold: n }));

  const latest = orders.slice(0, 5).map((o) => ({
    id: `RC-${o.id + 1000}`,
    date: new Date(+o.createdAt + PK).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" }).replace(" at ", ", "),
    name: o.shipName,
    product: o.items[0] ? o.items[0].productName + (o.items.length > 1 ? ` +${o.items.length - 1}` : "") : "-",
    total: amount(o),
    status: o.status,
  }));

  const low = colours.map((c) => ({ name: c.product.name, colour: c.name, left: c.stock }));
  return { ranges, waiting, statuses, perDay, best, latest, low };
}
