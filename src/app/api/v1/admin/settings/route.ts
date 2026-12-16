import { json, route } from "@/server/api/handler";
import { listSettings } from "@/server/admin-catalog";

/** GET /api/v1/admin/settings: every setting. admin only. */
export const GET = route({ auth: ["admin"] }, async () => json({ items: await listSettings() }));
