/**
 * Database connection strings. Vercel's Supabase integration provides them
 * with the ROVEN_ prefix. DATABASE_URL works for local use.
 *
 * - appUrl(): pooled URL for the running site.
 * - migrationUrl(): direct URL for `prisma migrate`.
 */
export function appUrl(): string | undefined {
  return process.env.ROVEN_POSTGRES_URL ?? process.env.DATABASE_URL;
}

export function migrationUrl(): string | undefined {
  const url =
    process.env.ROVEN_POSTGRES_URL_NON_POOLING ?? process.env.ROVEN_POSTGRES_URL ?? process.env.DATABASE_URL;
  if (!url) return undefined;
  if (isLocal(url)) return url;
  // Supabase certificates are not in the default trust store; keep TLS on
  // but do not verify the chain for the migration engine.
  const u = new URL(url);
  u.searchParams.delete("supa");
  u.searchParams.set("sslmode", "require");
  u.searchParams.set("sslaccept", "accept_invalid_certs");
  return u.toString();
}

/** Same URL without TLS flags: the `pg` driver gets its ssl options in code. */
export function pgConnectionString(url: string): string {
  const u = new URL(url);
  for (const k of ["sslmode", "sslaccept", "supa"]) u.searchParams.delete(k);
  return u.toString();
}

export function isLocal(url: string): boolean {
  const host = new URL(url).hostname;
  return host === "localhost" || host === "127.0.0.1";
}

/** TLS options for the `pg` driver: on for hosted databases, off for localhost. */
export function pgSsl(url: string): { rejectUnauthorized: false } | false {
  return isLocal(url) ? false : { rejectUnauthorized: false };
}
