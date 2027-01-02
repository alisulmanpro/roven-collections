import { z } from "zod";
import { db } from "@/lib/db";
import { ApiError, err } from "@/server/api/errors";
import { json, route } from "@/server/api/handler";
import { audit } from "@/server/audit";
import { supabaseServer } from "@/server/supabase";

const body = z.strictObject({
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password: z.string().min(1).max(200),
});

/** POST /api/v1/auth/login: team login. Sets the secure session cookie. */
export const POST = route(
  {
    body,
    rateLimit: [
      { name: "login-ip", limit: 20, windowSec: 15 * 60 },
      { name: "login-email", limit: 5, windowSec: 15 * 60, by: (c) => c.body.email },
    ],
  },
  async ({ body }) => {
    const supabase = await supabaseServer();
    const { data, error } = await supabase.auth.signInWithPassword(body);
    if (error || !data.user) {
      // Recorded without the email, so the log never holds who was guessed at.
      await audit({ userId: null, action: "auth.login_failed", tableName: "profiles" }).catch(() => {});
      throw new ApiError(401, "invalid_credentials", "Email or password is wrong.");
    }

    const profile = await db().profile.findUnique({ where: { id: data.user.id } });
    if (!profile || !profile.active) {
      await supabase.auth.signOut();
      await audit({ userId: null, action: "auth.login_blocked", tableName: "profiles" }).catch(() => {});
      throw err.forbidden("This account has no access.");
    }
    await audit({ userId: profile.id, action: "auth.login", tableName: "profiles", rowId: profile.id }).catch(() => {});
    return json({ user: { id: profile.id, email: profile.email, name: profile.name, role: profile.role } });
  },
);
