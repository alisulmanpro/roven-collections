import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

function url(): string {
  const v = process.env.NEXT_PUBLIC_ROVEN_SUPABASE_URL;
  if (!v) throw new Error("NEXT_PUBLIC_ROVEN_SUPABASE_URL is not set");
  return v;
}

function publishableKey(): string {
  const v = process.env.NEXT_PUBLIC_ROVEN_SUPABASE_PUBLISHABLE_KEY ?? process.env.ROVEN_SUPABASE_ANON_KEY;
  if (!v) throw new Error("NEXT_PUBLIC_ROVEN_SUPABASE_PUBLISHABLE_KEY is not set");
  return v;
}

/** Supabase client tied to the request's cookies (login session). */
export async function supabaseServer() {
  const store = await cookies();
  return createServerClient(url(), publishableKey(), {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        // A page cannot save cookies (only route handlers and server actions can). The proxy
        // renews the token before the page renders, so here the error is safe to ignore.
        try {
          for (const { name, value, options } of list) {
            store.set(name, value, { ...options, httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" });
          }
        } catch {
          /* called from a server component */
        }
      },
    },
  });
}

/** A client with no cookies and no saved session, for checking a password. */
export function supabaseStateless() {
  return createClient(url(), publishableKey(), { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Full-power client. Server only, never sent to the browser. */
export function supabaseAdmin() {
  const key = process.env.ROVEN_SUPABASE_SERVICE_ROLE_KEY ?? process.env.ROVEN_SUPABASE_SECRET_KEY;
  if (!key) throw new Error("ROVEN_SUPABASE_SERVICE_ROLE_KEY is not set");
  return createClient(url(), key, { auth: { persistSession: false, autoRefreshToken: false } });
}
