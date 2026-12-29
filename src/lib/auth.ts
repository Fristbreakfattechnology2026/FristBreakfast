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

/**
 * The signed-in team member for this request (null when signed out). Cached per request.
 * getClaims() checks the session token locally with Supabase's public signing key (ES256),
 * so this costs no round trip to Supabase Auth; the two small queries below run in parallel.
 */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const c = data?.claims;
  if (!c?.sub) return null;
  const email = typeof c.email === "string" ? c.email : "";
  const meta = (c.user_metadata ?? {}) as { full_name?: string };

  const [{ data: roleRows }, { data: profile }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", c.sub),
    supabase.from("profiles").select("full_name").eq("id", c.sub).maybeSingle(),
  ]);

  const roles = (roleRows ?? []).map((r) => r.role as Role).filter((r) => PLATFORM_ROLES.includes(r));
  return {
    id: c.sub,
    email,
    name: profile?.full_name || meta.full_name || email.split("@")[0] || "Team member",
    roles,
    emailVerified: isEmailVerified(c.amr),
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
