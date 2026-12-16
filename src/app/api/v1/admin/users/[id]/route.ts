import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { err } from "@/server/api/errors";
import { deleteUser, updateUser } from "@/server/admin-users";
import { userFields } from "../route";

const uuid = z.uuid();

const patch = z
  .strictObject({ name: userFields.name.optional(), role: userFields.role.optional(), active: userFields.active.optional() })
  .refine((v) => Object.keys(v).length > 0, { message: "Send at least one field to change" });

/** PATCH /api/v1/admin/users/{id}: change role, name, or switch a user off. admin only. */
export const PATCH = route({ auth: ["admin"], body: patch }, async ({ user, params, body }) => {
  if (!uuid.safeParse(params.id).success) throw err.notFound("User not found.");
  return json(await updateUser(params.id, body, user!));
});

/** DELETE /api/v1/admin/users/{id}: remove a user. The last admin cannot be removed. admin only. */
export const DELETE = route({ auth: ["admin"] }, async ({ user, params }) => {
  if (!uuid.safeParse(params.id).success) throw err.notFound("User not found.");
  await deleteUser(params.id, user!);
  return json({ ok: true });
});
