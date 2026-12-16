import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { intParam } from "@/server/api/params";
import { startImageUpload } from "@/server/admin-catalog";
import { MAX_IMAGE_BYTES } from "@/server/storage";

const body = z.strictObject({
  contentType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  size: z.number().int().min(1).max(MAX_IMAGE_BYTES, "Photos can be up to 2 MB"),
});

/** POST /api/v1/admin/products/{id}/images/upload-url: a one-time link to upload a photo straight to storage. admin only. */
export const POST = route(
  { auth: ["admin"], body, rateLimit: [{ name: "upload-url", limit: 60, windowSec: 3600, by: (c) => c.user!.id }] },
  async ({ params, body }) => json(await startImageUpload(intParam(params.id, "Product"), body)),
);
