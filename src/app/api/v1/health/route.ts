import { db } from "@/lib/db";
import { json, route } from "@/server/api/handler";

async function check(): Promise<boolean> {
  try {
    await db().$queryRaw`SELECT 1`;
    return true;
  } catch {
    return false;
  }
}

/** GET /api/v1/health: is the site and the database alive. */
export const GET = route({}, async () => {
  const ok = await check();
  return json({ ok, database: ok ? "up" : "down" }, ok ? 200 : 503);
});

/** HEAD /api/v1/health: same check, no body. For uptime monitors. */
export const HEAD = route({}, async () => {
  const ok = await check();
  return new Response(null, { status: ok ? 200 : 503 });
});
