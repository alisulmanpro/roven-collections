import { json, route } from "@/server/api/handler";
import { supabaseServer } from "@/server/supabase";

/** POST /api/v1/auth/logout: ends the session and clears the cookie. */
export const POST = route({}, async () => {
  const supabase = await supabaseServer();
  await supabase.auth.signOut();
  return json({ ok: true });
});
