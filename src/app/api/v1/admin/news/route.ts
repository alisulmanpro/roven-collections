import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { addNews, listNews, NEWS_MAX_LETTERS } from "@/server/admin-news";

/** A link stays on the site: a path like /products or a full https address. */
export const newsLink = z
  .string()
  .trim()
  .max(200)
  .refine((v) => (v.startsWith("/") && !v.startsWith("//")) || /^https:\/\/[^\s]+$/.test(v), { message: "A link starts with / or https://" })
  .nullable();
export const newsText = z.string().trim().min(3, "Please type the news text.").max(NEWS_MAX_LETTERS);

const create = z.strictObject({ text: newsText, link: newsLink.optional(), live: z.boolean().optional() });

/** GET /api/v1/admin/news: all news items, top first. admin only. */
export const GET = route({ auth: ["admin"] }, async () => json({ items: await listNews() }));

/** POST /api/v1/admin/news: add an item at the top (live or draft). admin only. */
export const POST = route({ auth: ["admin"], body: create }, async ({ user, body }) =>
  json(await addNews({ text: body.text, link: body.link ?? null, live: body.live ?? true }, user!), 201),
);
