import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { listAudit } from "@/server/admin-dev";

const query = z.strictObject({
  action: z.string().trim().regex(/^[a-z_.]{0,40}$/).optional(),
  before: z.coerce.number().int().positive().optional(),
});

/** GET /api/v1/admin/dev/audit: who changed what, newest first, 50 per page. admin, developer. */
export const GET = route({ auth: ["admin", "developer"], query }, async ({ query }) => json(await listAudit(query)));
