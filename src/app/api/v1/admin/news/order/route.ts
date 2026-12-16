import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { reorderNews } from "@/server/admin-news";

const body = z.strictObject({ ids: z.array(z.number().int().positive()).max(50) });

/** PUT /api/v1/admin/news/order: save the order, ids from top to bottom. admin only. */
export const PUT = route({ auth: ["admin"], body }, async ({ user, body }) => json({ items: await reorderNews(body.ids, user!) }));
