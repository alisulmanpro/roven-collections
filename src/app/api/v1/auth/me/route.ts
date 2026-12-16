import { z } from "zod";
import { db } from "@/lib/db";
import { audit } from "@/server/audit";
import { json, route } from "@/server/api/handler";
import { err } from "@/server/api/errors";

/** GET /api/v1/auth/me: who is logged in. */
export const GET = route({ auth: "any" }, async ({ user }) => {
  return json({ user });
});

const patch = z.strictObject({ name: z.string().trim().min(2).max(60) });

/** PATCH /api/v1/auth/me: change own name. */
export const PATCH = route({ auth: "any", body: patch }, async ({ user, body }) => {
  if (!user) throw err.unauthorized();
  const updated = await db().profile.update({ where: { id: user.id }, data: { name: body.name } });
  await audit({
    userId: user.id,
    action: "profile.rename",
    tableName: "profiles",
    rowId: user.id,
    before: { name: user.name },
    after: { name: updated.name },
  });
  return json({ user: { ...user, name: updated.name } });
});
