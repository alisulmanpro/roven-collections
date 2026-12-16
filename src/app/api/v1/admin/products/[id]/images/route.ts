import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { intParam } from "@/server/api/params";
import { addImage, updateImages } from "@/server/admin-catalog";

const add = z.strictObject({
  path: z.string().max(120),
  alt: z.string().trim().max(160).nullable().optional(),
});

/** POST /api/v1/admin/products/{id}/images: save a photo that was uploaded with the upload link. admin only. */
export const POST = route({ auth: ["admin"], body: add }, async ({ user, params, body }) => {
  return json(await addImage(intParam(params.id, "Product"), body, user!), 201);
});

const reorder = z.strictObject({
  items: z
    .array(
      z.strictObject({
        id: z.number().int().min(1),
        sortOrder: z.number().int().min(0).max(100).optional(),
        alt: z.string().trim().max(160).nullable().optional(),
      }),
    )
    .min(1)
    .max(8),
});

/** PATCH /api/v1/admin/products/{id}/images: change photo order and alt text in one call. admin only. */
export const PATCH = route({ auth: ["admin"], body: reorder }, async ({ user, params, body }) => {
  return json({ items: await updateImages(intParam(params.id, "Product"), body.items, user!) });
});
