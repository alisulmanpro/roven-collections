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
/** When the item stops showing (ISO time), or null for "until switched off". */
export const newsEndsAt = z.iso
  .datetime({ offset: true })
  .transform((v) => new Date(v))
  .refine((d) => d.getTime() > Date.now(), { message: "The end time must be in the future." })
  .nullable();

const create = z.strictObject({ text: newsText, link: newsLink.optional(), live: z.boolean().optional(), endsAt: newsEndsAt.optional() });

/** GET /api/v1/admin/news: all news items, top first. admin only. */
export const GET = route({ auth: ["admin"] }, async () => json({ items: await listNews() }));

/** POST /api/v1/admin/news: add an item at the top (live or draft). admin only. */
export const POST = route({ auth: ["admin"], body: create }, async ({ user, body }) =>
  json(await addNews({ text: body.text, link: body.link ?? null, live: body.live ?? true, endsAt: body.endsAt ?? null }, user!), 201),
);
