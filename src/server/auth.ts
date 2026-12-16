import "server-only";
import { cache } from "react";
import type { Role } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { supabaseServer } from "./supabase";

export type SessionUser = { id: string; email: string; name: string; role: Role };

/**
 * The logged-in team member, or null. The session is checked with Supabase
 * on every call (so a removed user is locked out at once), then the profile
 * must exist and be active.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const supabase = await supabaseServer();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  const profile = await db().profile.findUnique({ where: { id: data.user.id } });
  if (!profile || !profile.active) return null;
  return { id: profile.id, email: profile.email, name: profile.name, role: profile.role };
});
