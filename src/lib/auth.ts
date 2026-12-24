import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { can, type Module } from "@/lib/domain/logic";
import type { Role } from "@/lib/domain/types";

export const PLATFORM_ROLES: Role[] = ["super_admin", "management", "ops", "volunteer_coord", "finance"];
/** Roles that must use two-step verification (authenticator app) on every sign-in. */
export const MFA_ROLES: Role[] = ["super_admin", "management"];

export type Viewer = {
  id: string;
  email: string;
  name: string;
  roles: Role[];
  /** aal2 = signed in with password + authenticator code */
  aal: "aal1" | "aal2";
  hasTotp: boolean;
  needsMfa: boolean;
};

/** The signed-in team member for this request (null when signed out). Cached per request. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return null;

  const [{ data: roleRows }, { data: profile }, { data: aal }, { data: factors }] = await Promise.all([
    supabase.from("user_roles").select("role").eq("user_id", user.id),
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
    supabase.auth.mfa.listFactors(),
  ]);

  const roles = (roleRows ?? []).map((r) => r.role as Role).filter((r) => PLATFORM_ROLES.includes(r));
  const hasTotp = (factors?.totp ?? []).some((f) => f.status === "verified");
  return {
    id: user.id,
    email: user.email ?? "",
    name: profile?.full_name || (user.user_metadata?.full_name as string) || user.email?.split("@")[0] || "Team member",
    roles,
    aal: aal?.currentLevel === "aal2" ? "aal2" : "aal1",
    hasTotp,
    needsMfa: roles.some((r) => MFA_ROLES.includes(r)) || hasTotp,
  };
});

export const canAny = (roles: Role[], m: Module) => roles.some((r) => can(r, m));

/** Fully signed in: has a role and, where required, completed two-step verification. */
export const isReady = (v: Viewer) => v.roles.length > 0 && (!v.needsMfa || v.aal === "aal2");

export class AccessError extends Error {}

/** For Server Actions: returns the user-scoped client, or throws when not allowed. */
export async function requireAccess(module: Module | "team") {
  const viewer = await getViewer();
  if (!viewer || !isReady(viewer)) throw new AccessError("Please sign in again.");
  const ok = module === "team" ? viewer.roles.includes("super_admin") : canAny(viewer.roles, module);
  if (!ok) throw new AccessError("Your role doesn't allow this action.");
  return { viewer, supabase: await createClient() };
}
