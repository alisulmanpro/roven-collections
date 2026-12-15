import "server-only";
import { createHash } from "node:crypto";
import { db } from "@/lib/db";

/**
 * Fixed-window counter kept in Postgres (table rate_limits).
 * One atomic statement per call. The key is hashed, so raw phones, emails
 * and IPs are never stored.
 */
export async function hit(
  name: string,
  id: string,
  limit: number,
  windowSec: number,
): Promise<{ ok: boolean; retryAfterSec: number }> {
  const key = createHash("sha256").update(`${name}:${id}`).digest("hex");
  const rows = await db().$queryRaw<{ count: number; age: number }[]>`
    INSERT INTO rate_limits ("key", window_start, "count")
    VALUES (${key}, (now() AT TIME ZONE 'utc'), 1)
    ON CONFLICT ("key") DO UPDATE SET
      window_start = CASE
        WHEN rate_limits.window_start < (now() AT TIME ZONE 'utc') - make_interval(secs => ${windowSec}::double precision)
        THEN (now() AT TIME ZONE 'utc') ELSE rate_limits.window_start END,
      "count" = CASE
        WHEN rate_limits.window_start < (now() AT TIME ZONE 'utc') - make_interval(secs => ${windowSec}::double precision)
        THEN 1 ELSE rate_limits."count" + 1 END
    RETURNING "count", EXTRACT(EPOCH FROM ((now() AT TIME ZONE 'utc') - window_start))::double precision AS age`;
  const row = rows[0];
  // Now and then, drop counters older than a day.
  if (Math.random() < 0.01) {
    void db()
      .$executeRaw`DELETE FROM rate_limits WHERE window_start < (now() AT TIME ZONE 'utc') - interval '1 day'`
      .catch(() => undefined);
  }
  return { ok: row.count <= limit, retryAfterSec: Math.max(1, windowSec - row.age) };
}
