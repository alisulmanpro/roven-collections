import { json, route } from "@/server/api/handler";
import { getHealth } from "@/server/admin-dev";

/** GET /api/v1/admin/dev/health: database, counts, which settings are set (names only), build. admin, developer. */
export const GET = route({ auth: ["admin", "developer"] }, async () => json(await getHealth()));
