import "server-only";
import { db } from "@/lib/db";
import type { ContactInput } from "@/lib/contact";
import { err } from "./api/errors";
import { audit } from "./audit";
import type { SessionUser } from "./auth";
import { normalisePhone } from "./orders";

export async function saveContactMessage(input: ContactInput): Promise<void> {
  await db().contactMessage.create({
    data: {
      name: input.name,
      phone: input.phone ? normalisePhone(input.phone) : null,
      email: input.email || null,
      topic: input.topic,
      message: input.message,
    },
  });
}

export type MessageRow = { id: number; name: string; phone: string | null; email: string | null; topic: string; message: string; handled: boolean; createdAt: Date };

export async function listMessages(filter: "new" | "all"): Promise<MessageRow[]> {
  return db().contactMessage.findMany({
    where: filter === "new" ? { handled: false } : {},
    orderBy: { id: "desc" },
    take: 100,
  });
}

export const countNewMessages = () => db().contactMessage.count({ where: { handled: false } });

export async function setHandled(id: number, handled: boolean, user: SessionUser): Promise<void> {
  const r = await db().contactMessage.updateMany({ where: { id }, data: { handled } });
  if (r.count === 0) throw err.notFound("Message not found.");
  await audit({ userId: user.id, action: handled ? "message.handled" : "message.reopened", tableName: "contact_messages", rowId: id });
}
