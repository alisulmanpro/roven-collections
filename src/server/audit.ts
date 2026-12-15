import "server-only";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

/** Records an admin change. Keep `before` / `after` free of phone numbers and addresses. */
export async function audit(entry: {
  userId: string | null;
  action: string;
  tableName: string;
  rowId?: string | number;
  before?: Prisma.InputJsonValue;
  after?: Prisma.InputJsonValue;
}): Promise<void> {
  await db().auditLog.create({
    data: {
      userId: entry.userId,
      action: entry.action,
      tableName: entry.tableName,
      rowId: entry.rowId === undefined ? null : String(entry.rowId),
      before: entry.before,
      after: entry.after,
    },
  });
}
