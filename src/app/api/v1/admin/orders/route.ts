import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { decodeCursor, encodeCursor } from "@/server/api/cursor";
import { bulkStatus, listOrders, resolveOrderId } from "@/server/admin-orders";

const STATUS = z.enum(["new", "confirmed", "shipped", "delivered", "cancelled", "returned"]);

const query = z.strictObject({
  status: STATUS.optional(),
  city: z.string().trim().max(60).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  q: z.string().trim().max(40).optional(),
  isTest: z.enum(["true", "false", "all"]).default("false"),
  sort: z.enum(["newest", "oldest"]).default("newest"),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().max(20).optional(),
});

/** GET /api/v1/admin/orders: list with filters and paging. admin, developer (private details hidden). */
export const GET = route({ auth: ["admin", "developer"], query }, async ({ user, query }) => {
  const { cursor, ...filters } = query;
  const { items, nextId } = await listOrders({ ...filters, afterId: decodeCursor(cursor) }, user!);
  return json({ items, nextCursor: nextId ? encodeCursor(nextId) : null });
});

const bulk = z.strictObject({
  ids: z.array(z.string().max(20)).min(1).max(50),
  status: STATUS,
  note: z.string().trim().max(300).optional(),
});

/** PATCH /api/v1/admin/orders: the same status for many orders (up to 50). admin only. */
export const PATCH = route({ auth: ["admin"], body: bulk }, async ({ user, body }) => {
  const ids: number[] = [];
  const bad: { orderNo: string; code: string; message: string }[] = [];
  for (const raw of new Set(body.ids)) {
    try {
      ids.push(resolveOrderId(raw));
    } catch {
      bad.push({ orderNo: raw.slice(0, 20), code: "not_found", message: "Order not found." });
    }
  }
  const result = await bulkStatus([...new Set(ids)], body.status, body.note, user!);
  return json({ ...result, failed: [...result.failed, ...bad] });
});
