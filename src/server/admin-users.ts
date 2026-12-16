import "server-only";
import { randomBytes } from "node:crypto";
import type { Role } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { audit } from "./audit";
import { ApiError, err } from "./api/errors";
import { orConflict } from "./admin-catalog";
import { supabaseAdmin } from "./supabase";
import type { SessionUser } from "./auth";

const view = (p: { id: string; email: string; name: string; role: Role; active: boolean; createdAt: Date }) => ({
  id: p.id, email: p.email, name: p.name, role: p.role, active: p.active, createdAt: p.createdAt,
});

export async function listUsers() {
  const rows = await db().profile.findMany({ orderBy: { createdAt: "asc" } });
  return rows.map(view);
}

/**
 * Adds a team member. There is no invite email: a temporary password is made,
 * shown once to the admin, and the new person changes it after the first login.
 */
export async function createUser(input: { email: string; name: string; role: Role }, actor: SessionUser) {
  if (await db().profile.findUnique({ where: { email: input.email } })) throw err.conflict("This email is already on the team.", "email_taken");
  const temporaryPassword = randomBytes(12).toString("base64url");
  const created = await supabaseAdmin().auth.admin.createUser({ email: input.email, password: temporaryPassword, email_confirm: true });
  if (created.error || !created.data.user) {
    throw new ApiError(409, "email_taken", "This email already has a login. Ask the owner of the email to use it, or use another email.");
  }
  const id = created.data.user.id;
  try {
    const profile = await orConflict(() => db().profile.create({ data: { id, ...input } }), "This email is already on the team.", "email_taken");
    await audit({ userId: actor.id, action: "user.create", tableName: "profiles", rowId: id, after: { role: input.role } });
    return { user: view(profile), temporaryPassword };
  } catch (e) {
    await supabaseAdmin().auth.admin.deleteUser(id); // do not leave a login without a profile
    throw e;
  }
}

/** The team must always keep at least one active admin. */
async function assertNotLastAdmin(target: { id: string; role: Role; active: boolean }) {
  if (target.role !== "admin" || !target.active) return;
  const others = await db().profile.count({ where: { role: "admin", active: true, id: { not: target.id } } });
  if (others === 0) throw err.conflict("This is the last active admin. Add another admin first.", "last_admin");
}

export async function updateUser(id: string, patch: { name?: string; role?: Role; active?: boolean }, actor: SessionUser) {
  const cur = await db().profile.findUnique({ where: { id } });
  if (!cur) throw err.notFound("User not found.");
  const losesAdmin = (patch.role !== undefined && patch.role !== "admin") || patch.active === false;
  if (id === actor.id && (patch.role !== undefined || patch.active !== undefined)) {
    throw err.conflict("You cannot change your own role or switch yourself off.", "cannot_change_self");
  }
  if (losesAdmin) await assertNotLastAdmin(cur);
  const updated = await db().profile.update({ where: { id }, data: patch });
  if (patch.active !== undefined) {
    // Also block the login itself. The profile check already stops every request at once.
    await supabaseAdmin().auth.admin.updateUserById(id, { ban_duration: patch.active ? "none" : "876000h" }).catch(() => undefined);
  }
  await audit({
    userId: actor.id, action: "user.update", tableName: "profiles", rowId: id,
    before: { role: cur.role, active: cur.active }, after: { role: updated.role, active: updated.active },
  });
  return view(updated);
}

export async function deleteUser(id: string, actor: SessionUser) {
  const cur = await db().profile.findUnique({ where: { id } });
  if (!cur) throw err.notFound("User not found.");
  if (id === actor.id) throw err.conflict("You cannot remove yourself.", "cannot_change_self");
  await assertNotLastAdmin(cur);
  await db().profile.delete({ where: { id } });
  const r = await supabaseAdmin().auth.admin.deleteUser(id);
  if (r.error) console.error("[users] profile removed but login delete failed:", r.error.message);
  await audit({ userId: actor.id, action: "user.delete", tableName: "profiles", rowId: id, before: { role: cur.role } });
}
