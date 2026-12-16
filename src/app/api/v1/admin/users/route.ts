import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { createUser, listUsers } from "@/server/admin-users";

/** GET /api/v1/admin/users: team members and roles. admin only. */
export const GET = route({ auth: ["admin"] }, async () => json({ items: await listUsers() }));

export const userFields = {
  name: z.string().trim().min(2).max(60),
  role: z.enum(["admin", "seo", "developer"]),
  active: z.boolean(),
};

const create = z.strictObject({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  name: userFields.name,
  role: userFields.role,
});

/**
 * POST /api/v1/admin/users: add a team member. The answer holds a temporary
 * password, shown once. admin only.
 */
export const POST = route(
  { auth: ["admin"], body: create, rateLimit: [{ name: "user-create", limit: 20, windowSec: 3600, by: (c) => c.user!.id }] },
  async ({ user, body }) => json(await createUser(body, user!), 201),
);
