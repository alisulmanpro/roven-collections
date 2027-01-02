import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { intParam } from "@/server/api/params";
import { deleteNews, updateNews } from "@/server/admin-news";
import { newsEndsAt, newsLink, newsText } from "../route";

const patch = z
  .strictObject({ text: newsText.optional(), link: newsLink.optional(), live: z.boolean().optional(), endsAt: newsEndsAt.optional() })
  .refine((v) => Object.keys(v).length > 0, { message: "Send at least one field to change" });

/** PATCH /api/v1/admin/news/{id}: edit the text, link or end time, or switch it on or off. admin only. */
export const PATCH = route({ auth: ["admin"], body: patch }, async ({ user, params, body }) =>
  json(await updateNews(intParam(params.id, "News item"), body, user!)),
);

/** DELETE /api/v1/admin/news/{id}: delete an item. admin only. */
export const DELETE = route({ auth: ["admin"] }, async ({ user, params }) => {
  await deleteNews(intParam(params.id, "News item"), user!);
  return json({ ok: true });
});
