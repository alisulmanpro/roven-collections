import { cachedJson, route } from "@/server/api/handler";
import { getPublicSettings } from "@/server/catalog";

/** GET /api/v1/settings/public: only the settings the website may show. */
export const GET = route({}, async ({ req }) => cachedJson(req, await getPublicSettings()));
