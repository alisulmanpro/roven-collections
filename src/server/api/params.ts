import "server-only";
import { err } from "./errors";

/** A whole-number id from the URL, or a 404. */
export function intParam(value: string | undefined, what = "Item"): number {
  if (!value || !/^\d{1,9}$/.test(value) || Number(value) < 1) throw err.notFound(`${what} not found.`);
  return Number(value);
}
