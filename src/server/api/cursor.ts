import "server-only";
import { err } from "./errors";

/** Opaque "start after this id" marker for lists sorted by id. */
export const encodeCursor = (id: number) => Buffer.from(String(id)).toString("base64url");

export function decodeCursor(cursor?: string): number | undefined {
  if (!cursor) return undefined;
  const text = Buffer.from(cursor, "base64url").toString();
  if (!/^\d{1,9}$/.test(text) || Number(text) < 1) throw err.badRequest("The cursor is not valid.");
  return Number(text);
}
