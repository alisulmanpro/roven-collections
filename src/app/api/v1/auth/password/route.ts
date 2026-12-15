import { z } from "zod";
import { audit } from "@/server/audit";
import { ApiError, err } from "@/server/api/errors";
import { json, route } from "@/server/api/handler";
import { supabaseServer, supabaseStateless } from "@/server/supabase";

const body = z
  .strictObject({
    currentPassword: z.string().min(1).max(200),
    newPassword: z.string().min(10, "Use at least 10 characters").max(72),
  })
  .refine((v) => v.currentPassword !== v.newPassword, { path: ["newPassword"], message: "Choose a different password" });

/** PUT /api/v1/auth/password: change own password. Other devices are logged out. */
export const PUT = route(
  { auth: "any", body, rateLimit: [{ name: "password", limit: 5, windowSec: 15 * 60, by: (c) => c.user?.id ?? c.ip }] },
  async ({ user, body }) => {
    if (!user) throw err.unauthorized();
    // Check the old password with a separate client so the cookie session is untouched.
    const check = await supabaseStateless().auth.signInWithPassword({ email: user.email, password: body.currentPassword });
    if (check.error) throw new ApiError(400, "wrong_password", "The current password is wrong.");

    const supabase = await supabaseServer();
    const { error } = await supabase.auth.updateUser({ password: body.newPassword });
    if (error) throw new ApiError(400, "password_rejected", "That password was not accepted. Try a longer or less common one.");
    await supabase.auth.signOut({ scope: "others" });
    await audit({ userId: user.id, action: "auth.password_change", tableName: "profiles", rowId: user.id });
    return json({ ok: true });
  },
);
