/**
 * Creates the first admin on the first build after ROVEN_ADMIN_EMAIL and
 * ROVEN_ADMIN_PASSWORD are set. Does nothing when that profile already exists,
 * so it never resets a password. Remove ROVEN_ADMIN_PASSWORD from the host
 * after the first run.
 */
import { createClient } from "@supabase/supabase-js";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";
import { appUrl, pgConnectionString, pgSsl } from "../src/lib/db-url";

async function main() {
  const email = process.env.ROVEN_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ROVEN_ADMIN_PASSWORD;
  const name = process.env.ROVEN_ADMIN_NAME?.trim() || "Admin";
  const dbUrl = appUrl();
  const supaUrl = process.env.NEXT_PUBLIC_ROVEN_SUPABASE_URL;
  const key = process.env.ROVEN_SUPABASE_SERVICE_ROLE_KEY ?? process.env.ROVEN_SUPABASE_SECRET_KEY;

  if (!email || !password) return console.log("[admin] ROVEN_ADMIN_EMAIL / ROVEN_ADMIN_PASSWORD not set, skipping");
  if (!dbUrl || !supaUrl || !key) return console.log("[admin] database or Supabase settings missing, skipping");

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: pgConnectionString(dbUrl), ssl: pgSsl(dbUrl) }),
  });
  try {
    if (await prisma.profile.findUnique({ where: { email } })) return console.log("[admin] profile exists, skipping");

    const supabase = createClient(supaUrl, key, { auth: { persistSession: false, autoRefreshToken: false } });
    let id: string | undefined;
    const created = await supabase.auth.admin.createUser({ email, password, email_confirm: true });
    if (created.data.user) {
      id = created.data.user.id;
    } else {
      // The login may already exist in Supabase (made by hand): find it.
      for (let page = 1; page <= 20 && !id; page++) {
        const list = await supabase.auth.admin.listUsers({ page, perPage: 100 });
        if (list.error || list.data.users.length === 0) break;
        id = list.data.users.find((u) => u.email?.toLowerCase() === email)?.id;
      }
      if (!id) throw new Error(`could not create or find the login: ${created.error?.message}`);
    }
    await prisma.profile.create({ data: { id, email, name, role: "admin" } });
    console.log("[admin] first admin created. Now remove ROVEN_ADMIN_PASSWORD from the host settings.");
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  // Never stop the whole build for this.
  console.error("[admin] failed:", e instanceof Error ? e.message : e);
});
