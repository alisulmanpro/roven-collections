import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { err } from "@/server/api/errors";
import { saveSetting } from "@/server/admin-catalog";

const body = z.strictObject({ value: z.string().max(500) });

/** PUT /api/v1/admin/settings/{key}: save one setting (announcement, free delivery limit, ...). admin only. */
export const PUT = route({ auth: ["admin"], body }, async ({ user, params, body }) => {
  if (!/^[a-z][a-z0-9_]{1,39}$/.test(params.key)) throw err.badRequest("A setting name uses lowercase letters, numbers and _.");
  return json(await saveSetting(params.key, body.value, user!));
});
