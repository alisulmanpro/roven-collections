import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { appUrl, pgConnectionString, pgSsl } from "./db-url";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

/** True when a database URL is configured (it is not on a fresh checkout). */
export const hasDatabase = Boolean(appUrl());

function create(): PrismaClient {
  const url = appUrl();
  if (!url) throw new Error("No database URL. Set ROVEN_POSTGRES_URL (or DATABASE_URL).");
  const adapter = new PrismaPg({
    connectionString: pgConnectionString(url),
    ssl: pgSsl(url),
    max: 5,
  });
  return new PrismaClient({ adapter });
}

/** One client per server process (also survives hot reload in dev). */
export function db(): PrismaClient {
  return (globalForPrisma.prisma ??= create());
}
