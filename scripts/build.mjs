// Build for Vercel and local use.
// 1. generate the Prisma client
// 2. if a database is configured: apply migrations, seed the catalogue, create the first admin
// 3. next build
import { spawnSync } from "node:child_process";

function run(cmd, args) {
  const r = spawnSync(cmd, args, { stdio: "inherit", shell: process.platform === "win32" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

const hasDb = Boolean(
  process.env.ROVEN_POSTGRES_URL_NON_POOLING || process.env.ROVEN_POSTGRES_URL || process.env.DATABASE_URL,
);

run("pnpm", ["exec", "prisma", "generate"]);
if (hasDb) {
  run("pnpm", ["exec", "prisma", "migrate", "deploy"]);
  run("pnpm", ["exec", "tsx", "prisma/seed.ts"]);
  run("pnpm", ["exec", "tsx", "prisma/ensure-admin.ts"]);
} else {
  console.log("[build] no database URL set, skipping migrations and seed");
}
run("pnpm", ["exec", "next", "build"]);
