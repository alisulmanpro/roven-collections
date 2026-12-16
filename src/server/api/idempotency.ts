import "server-only";
import { NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { err } from "./errors";

const KEY = /^[A-Za-z0-9_-]{8,100}$/;

/**
 * Makes a POST safe to repeat. The caller sends `Idempotency-Key`. The first
 * request runs; a repeat with the same key gets the saved answer instead of
 * running again (so a double click saves one order).
 */
export async function withIdempotency(
  req: Request,
  scope: string,
  run: () => Promise<{ status: number; body: unknown }>,
): Promise<Response> {
  const key = req.headers.get("idempotency-key") ?? "";
  if (!KEY.test(key)) {
    throw err.badRequest("Send an Idempotency-Key header (8 to 100 letters, numbers, - or _).");
  }
  const prisma = db();
  try {
    await prisma.idempotencyKey.create({ data: { scope, key } });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      const saved = await prisma.idempotencyKey.findUnique({ where: { scope_key: { scope, key } } });
      if (saved?.status == null) throw err.conflict("The first request with this key is still running.", "in_progress");
      return NextResponse.json(saved.response, { status: saved.status, headers: { "Idempotent-Replay": "true" } });
    }
    throw e;
  }
  try {
    const out = await run();
    // Only keep answers that are final. A server error can be tried again.
    if (out.status < 500) {
      await prisma.idempotencyKey.update({
        where: { scope_key: { scope, key } },
        data: { status: out.status, response: out.body as Prisma.InputJsonValue },
      });
    } else {
      await prisma.idempotencyKey.delete({ where: { scope_key: { scope, key } } });
    }
    return NextResponse.json(out.body, { status: out.status });
  } catch (e) {
    await prisma.idempotencyKey.delete({ where: { scope_key: { scope, key } } }).catch(() => undefined);
    throw e;
  } finally {
    if (Math.random() < 0.01) {
      void prisma.idempotencyKey
        .deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 24 * 3600 * 1000) } } })
        .catch(() => undefined);
    }
  }
}
