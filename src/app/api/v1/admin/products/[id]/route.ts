import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { err } from "@/server/api/errors";
import { intParam } from "@/server/api/params";
import { deleteProduct, getProduct, SEO_FIELDS, updateProduct } from "@/server/admin-catalog";
import { productFields } from "../route";

/** GET /api/v1/admin/products/{id}: one product with photos and colours. admin, seo (cost price hidden for seo). */
export const GET = route({ auth: ["admin", "seo"] }, async ({ user, params }) => {
  return json(await getProduct(intParam(params.id, "Product"), user!));
});

const patch = z
  .strictObject(Object.fromEntries(Object.entries(productFields).map(([k, v]) => [k, v.optional()])) as {
    [K in keyof typeof productFields]: z.ZodOptional<(typeof productFields)[K]>;
  })
  .refine((v) => Object.keys(v).length > 0, { message: "Send at least one field to change" });

/** PATCH /api/v1/admin/products/{id}: change only the fields sent. seo may change only seoTitle and seoDescription. */
export const PATCH = route({ auth: ["admin", "seo"], body: patch }, async ({ user, params, body }) => {
  if (user!.role === "seo" && Object.keys(body).some((k) => !(SEO_FIELDS as readonly string[]).includes(k))) {
    throw err.forbidden("The SEO role can change only the SEO title and description.");
  }
  return json(await updateProduct(intParam(params.id, "Product"), body, user!));
});

/** DELETE /api/v1/admin/products/{id}: removed for good if never ordered, otherwise hidden. admin only. */
export const DELETE = route({ auth: ["admin"] }, async ({ user, params }) => {
  return json(await deleteProduct(intParam(params.id, "Product"), user!));
});
