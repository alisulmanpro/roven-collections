import "server-only";
import { db } from "@/lib/db";
import { err } from "./api/errors";
import { audit } from "./audit";
import { refresh } from "./catalog";
import type { SessionUser } from "./auth";

export const NEWS_MAX_ITEMS = 8;
export const NEWS_MAX_LETTERS = 120;

export type NewsRow = { id: number; text: string; link: string | null; live: boolean; endsAt: Date | null };

const pick = { id: true, text: true, link: true, live: true, endsAt: true } as const;

export async function listNews(): Promise<NewsRow[]> {
  return db().newsItem.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "desc" }], select: pick });
}

/** New items go to the top. */
export async function addNews(input: { text: string; link: string | null; live: boolean; endsAt: Date | null }, user: SessionUser): Promise<NewsRow> {
  if ((await db().newsItem.count()) >= NEWS_MAX_ITEMS) throw err.badRequest(`You can keep up to ${NEWS_MAX_ITEMS} items. Delete an old one first.`);
  const first = await db().newsItem.findFirst({ orderBy: { sortOrder: "asc" }, select: { sortOrder: true } });
  const row = await db().newsItem.create({ data: { ...input, sortOrder: (first?.sortOrder ?? 1) - 1 }, select: pick });
  await audit({ userId: user.id, action: "news.create", tableName: "news_items", rowId: row.id });
  refresh("news");
  return row;
}

export async function updateNews(id: number, patch: { text?: string; link?: string | null; live?: boolean; endsAt?: Date | null }, user: SessionUser): Promise<NewsRow> {
  if (!(await db().newsItem.findUnique({ where: { id }, select: { id: true } }))) throw err.notFound("News item not found.");
  const row = await db().newsItem.update({ where: { id }, data: patch, select: pick });
  await audit({ userId: user.id, action: "news.update", tableName: "news_items", rowId: id, after: { fields: Object.keys(patch) } });
  refresh("news");
  return row;
}

export async function deleteNews(id: number, user: SessionUser): Promise<void> {
  const r = await db().newsItem.deleteMany({ where: { id } });
  if (r.count === 0) throw err.notFound("News item not found.");
  await audit({ userId: user.id, action: "news.delete", tableName: "news_items", rowId: id });
  refresh("news");
}

/** Saves the order: ids from top to bottom. Every id must exist. */
export async function reorderNews(ids: number[], user: SessionUser): Promise<NewsRow[]> {
  const have = await db().newsItem.findMany({ select: { id: true } });
  if (ids.length !== have.length || new Set(ids).size !== ids.length || !ids.every((i) => have.some((h) => h.id === i))) {
    throw err.badRequest("The list changed. Reload the page and try again.");
  }
  await db().$transaction(ids.map((id, i) => db().newsItem.update({ where: { id }, data: { sortOrder: i } })));
  await audit({ userId: user.id, action: "news.reorder", tableName: "news_items" });
  refresh("news");
  return listNews();
}
