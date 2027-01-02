import "server-only";
import { db, hasDatabase } from "@/lib/db";
import { refresh, TAG } from "./catalog";
import { audit } from "./audit";
import type { SessionUser } from "./auth";
import { whatsappConfigured } from "./notify/whatsapp";

/** Settings the site needs, by name only. Values are never read out or shown. */
const ENV_CHECKS: { name: string; need: "required" | "optional"; note: string }[] = [
  { name: "ROVEN_POSTGRES_URL", need: "required", note: "Database (pooled) for the running site" },
  { name: "ROVEN_POSTGRES_URL_NON_POOLING", need: "required", note: "Database (direct) for migrations" },
  { name: "NEXT_PUBLIC_ROVEN_SUPABASE_URL", need: "required", note: "Supabase project (login and photos)" },
  { name: "NEXT_PUBLIC_ROVEN_SUPABASE_PUBLISHABLE_KEY", need: "required", note: "Supabase public key" },
  { name: "ROVEN_SUPABASE_SERVICE_ROLE_KEY", need: "required", note: "Supabase server key (photo uploads)" },
  { name: "NEXT_PUBLIC_SITE_URL", need: "optional", note: "Live domain (default rovencollection.com)" },
  { name: "NEXT_PUBLIC_WHATSAPP_NUMBER", need: "optional", note: "Number in the WhatsApp chat links" },
  { name: "ROVEN_WHATSAPP_TOKEN", need: "optional", note: "WhatsApp order alerts" },
  { name: "ROVEN_WHATSAPP_PHONE_NUMBER_ID", need: "optional", note: "WhatsApp order alerts" },
];

export type Health = {
  database: { ok: boolean; ms: number | null };
  counts: { products: number; orders: number; testOrders: number; customers: number; newOrders: number } | null;
  env: { name: string; need: string; note: string; set: boolean }[];
  warnings: string[];
  build: { commit: string | null; env: string; node: string };
  whatsapp: boolean;
};

export async function getHealth(): Promise<Health> {
  let database: Health["database"] = { ok: false, ms: null };
  let counts: Health["counts"] = null;
  if (hasDatabase) {
    const t = Date.now();
    try {
      await db().$queryRaw`SELECT 1`;
      database = { ok: true, ms: Date.now() - t };
      const [products, orders, testOrders, customers, newOrders] = await Promise.all([
        db().product.count({ where: { active: true } }),
        db().order.count({ where: { isTest: false } }),
        db().order.count({ where: { isTest: true } }),
        db().customer.count({ where: { erased: false } }),
        db().order.count({ where: { isTest: false, status: "new" } }),
      ]);
      counts = { products, orders, testOrders, customers, newOrders };
    } catch {
      database = { ok: false, ms: null };
    }
  }
  const env = ENV_CHECKS.map((e) => ({ ...e, set: Boolean(process.env[e.name]?.trim()) }));
  const warnings: string[] = [];
  if (process.env.ROVEN_ADMIN_PASSWORD) warnings.push("ROVEN_ADMIN_PASSWORD is still set on the host. The first admin exists, so remove it.");
  for (const e of env) if (e.need === "required" && !e.set) warnings.push(`${e.name} is not set: ${e.note.toLowerCase()} will not work.`);
  if (!database.ok && hasDatabase) warnings.push("The database did not answer.");
  return {
    database,
    counts,
    env,
    warnings,
    build: {
      commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
      env: process.env.VERCEL_ENV ?? process.env.NODE_ENV ?? "unknown",
      node: process.version,
    },
    whatsapp: whatsappConfigured(),
  };
}

export type AuditRow = { id: number; at: string; who: string; action: string; table: string; row: string | null };

/** Newest first, 50 at a time. `before` is the last id of the previous page. */
export async function listAudit(opts: { action?: string; before?: number }): Promise<{ items: AuditRow[]; next: number | null }> {
  const take = 50;
  const rows = await db().auditLog.findMany({
    where: { ...(opts.action && { action: { startsWith: opts.action } }), ...(opts.before && { id: { lt: opts.before } }) },
    orderBy: { id: "desc" },
    take: take + 1,
    select: { id: true, createdAt: true, userId: true, action: true, tableName: true, rowId: true },
  });
  const page = rows.slice(0, take);
  const ids = [...new Set(page.flatMap((r) => (r.userId ? [r.userId] : [])))];
  const people = ids.length ? await db().profile.findMany({ where: { id: { in: ids } }, select: { id: true, name: true } }) : [];
  return {
    items: page.map((r) => ({
      id: r.id,
      at: r.createdAt.toISOString(),
      who: r.userId ? (people.find((p) => p.id === r.userId)?.name ?? "Removed member") : "System",
      action: r.action,
      table: r.tableName,
      row: r.rowId,
    })),
    next: rows.length > take ? page[page.length - 1].id : null,
  };
}

export const CACHE_TAGS = Object.keys(TAG) as (keyof typeof TAG)[];

/** Makes the website read fresh data for one part (products, categories, settings or news). */
export async function refreshCache(tag: keyof typeof TAG, user: SessionUser): Promise<void> {
  refresh(tag);
  await audit({ userId: user.id, action: "cache.refresh", tableName: "cache", rowId: tag });
}
