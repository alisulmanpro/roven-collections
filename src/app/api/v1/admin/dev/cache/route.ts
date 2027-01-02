import { z } from "zod";
import { json, route } from "@/server/api/handler";
import { CACHE_TAGS, refreshCache } from "@/server/admin-dev";

const body = z.strictObject({ tag: z.enum(CACHE_TAGS as [string, ...string[]]) });

/** POST /api/v1/admin/dev/cache: make the website read fresh data for one part. admin, developer. */
export const POST = route(
  { auth: ["admin", "developer"], body, rateLimit: [{ name: "cache-refresh", limit: 30, windowSec: 3600, by: (c) => c.user?.id ?? c.ip }] },
  async ({ user, body }) => {
    await refreshCache(body.tag as (typeof CACHE_TAGS)[number], user!);
    return json({ ok: true, tag: body.tag });
  },
);
