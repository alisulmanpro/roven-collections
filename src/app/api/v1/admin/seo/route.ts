import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { getSeoPages, listSeoProducts, saveSeoPages } from "@/server/admin-seo";

const title = z.string().trim().max(70, "Keep the title under 70 letters.");
const description = z.string().trim().max(200, "Keep the description under 200 letters.");
const body = z
  .strictObject({
    homeTitle: title.optional(),
    homeDescription: description.optional(),
    productsTitle: title.optional(),
    productsDescription: description.optional(),
    // The code from Google Search Console's "HTML tag" option (only the content value).
    googleVerification: z.string().trim().regex(/^([A-Za-z0-9_-]{10,100})?$/, "Paste only the code from Google's meta tag.").optional(),
  })
  .refine((v) => Object.keys(v).length > 0, { message: "Send at least one field to change" });

/** GET /api/v1/admin/seo: page-level SEO text and every product's SEO fields. admin, seo. */
export const GET = route({ auth: ["admin", "seo"] }, async () => json({ pages: await getSeoPages(), products: await listSeoProducts() }));

/** PUT /api/v1/admin/seo: save page-level SEO text (home, all watches, Google verification). admin, seo. */
export const PUT = route({ auth: ["admin", "seo"], body }, async ({ user, body }) => json({ pages: await saveSeoPages(body, user!) }));
