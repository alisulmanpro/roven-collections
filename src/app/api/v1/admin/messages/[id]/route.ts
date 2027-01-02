import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { intParam } from "@/server/api/params";
import { setHandled } from "@/server/contact";

const body = z.strictObject({ handled: z.boolean() });

/** PATCH /api/v1/admin/messages/{id}: mark a contact message as answered, or open it again. admin only. */
export const PATCH = route({ auth: ["admin"], body }, async ({ user, params, body }) => {
  await setHandled(intParam(params.id, "Message"), body.handled, user!);
  return json({ ok: true, handled: body.handled });
});
