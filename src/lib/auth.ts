import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { isEmailVerified } from "@/lib/supabase/amr";
import { can, type Module } from "@/lib/domain/logic";
import type { Role } from "@/lib/domain/types";

export const PLATFORM_ROLES: Role[] = ["super_admin", "management", "ops", "volunteer_coord", "finance"];

export type Viewer = {
  id: string;
  email: string;
  name: string;
  roles: Role[];
  /** Signed in with password AND the emailed code (or arrived from an invite / reset email). */
  emailVerified: boolean;
};

/** The signed-in team member for this request (null when signed out). Cached per request. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return null;

  const [{ data: roleRows }, { data: profile }, { data: claims }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", user.id),
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    supabase.auth.getClaims(),
  ]);

  const roles = (roleRows ?? []).map((r) => r.role as Role).filter((r) => PLATFORM_ROLES.includes(r));
  return {
    id: user.id,
    email: user.email ?? "",
    name: profile?.full_name || (user.user_metadata?.full_name as string) || user.email?.split("@")[0] || "Team member",
    roles,
    emailVerified: isEmailVerified(claims?.claims?.amr),
  };
});

export const canAny = (roles: Role[], m: Module) => roles.some((r) => can(r, m));

/** Fully signed in: has a role and confirmed the emailed sign-in code. */
export const isReady = (v: Viewer) => v.roles.length > 0 && v.emailVerified;

export class AccessError extends Error {}

/** For Server Actions: returns the user-scoped client, or throws when not allowed. */
export async function requireAccess(module: Module | "team") {
  const viewer = await getViewer();
  if (!viewer || !isReady(viewer)) throw new AccessError("Please sign in again.");
  const ok = module === "team" ? viewer.roles.includes("super_admin") : canAny(viewer.roles, module);
  if (!ok) throw new AccessError("Your role doesn't allow this action.");
  return { viewer, supabase: await createClient() };
}
