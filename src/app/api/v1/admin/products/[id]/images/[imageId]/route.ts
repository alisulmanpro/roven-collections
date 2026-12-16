import { json, route } from "@/server/api/handler";
import { intParam } from "@/server/api/params";
import { deleteImage } from "@/server/admin-catalog";

/** DELETE /api/v1/admin/products/{id}/images/{imageId}: remove a photo, also from storage. admin only. */
export const DELETE = route({ auth: ["admin"] }, async ({ user, params }) => {
  await deleteImage(intParam(params.id, "Product"), intParam(params.imageId, "Photo"), user!);
  return json({ ok: true });
});
