import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Keeps the admin login fresh. An expired login token has to be renewed and the
 * new cookie saved, and Next.js only lets a proxy (or a route handler) save
 * cookies, not a page. Without this step an expired token crashed /admin.
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_ROVEN_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_ROVEN_SUPABASE_PUBLISHABLE_KEY ?? process.env.ROVEN_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.next();

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => {
        // The page that renders next must see the new token too.
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) {
          response.cookies.set(name, value, { ...options, httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" });
        }
      },
    },
  });
  // Renews the token when it has expired. The pages still check the user themselves.
  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
