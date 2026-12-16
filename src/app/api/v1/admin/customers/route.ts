import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { decodeCursor, encodeCursor } from "@/server/api/cursor";
import { listCustomers } from "@/server/admin-customers";

const query = z.strictObject({
  q: z.string().trim().max(40).optional(),
  verified: z.enum(["true", "false"]).transform((v) => v === "true").optional(),
  sort: z.enum(["newest", "oldest"]).default("newest"),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  cursor: z.string().max(20).optional(),
});

/** GET /api/v1/admin/customers: list customers. admin, developer (private details hidden). */
export const GET = route({ auth: ["admin", "developer"], query }, async ({ user, query }) => {
  const { cursor, ...filters } = query;
  const { items, nextId } = await listCustomers({ ...filters, afterId: decodeCursor(cursor) }, user!);
  return json({ items, nextCursor: nextId ? encodeCursor(nextId) : null });
});
