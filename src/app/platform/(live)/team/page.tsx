import { Suspense } from "react";
import { getViewer } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { LoadError, NoAccess, PageSkeleton } from "@/components/platform/live/server-bits";
import { TeamLive } from "@/components/platform/live/team";
import type { MemberRow } from "@/components/platform/live/types";
import type { Role } from "@/lib/domain/types";

export const metadata = { title: "Team & access" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Data />
    </Suspense>
  );
}

async function Data() {
  const viewer = (await getViewer())!;
  if (!viewer.roles.includes("super_admin")) return <NoAccess />;
  // Only reached by a verified Super Admin, so the admin client is safe here.
  const admin = supabaseAdmin();
  const [users, roles, profiles] = await Promise.all([
    admin.auth.admin.listUsers({ perPage: 200 }),
    admin.from("user_roles").select("user_id,role"),
    admin.from("profiles").select("id,full_name"),
  ]);
  if (users.error) return <LoadError what="team members" />;
  const roleOf = new Map((roles.data ?? []).map((r) => [r.user_id, r.role as Role]));
  const nameOf = new Map((profiles.data ?? []).map((p) => [p.id, p.full_name as string]));
  const members: MemberRow[] = users.data.users
    .map((u) => ({
      id: u.id,
      email: u.email ?? "",
      name: nameOf.get(u.id) || (u.user_metadata?.full_name as string) || "",
      role: roleOf.get(u.id) ?? null,
      invited_at: u.invited_at ?? null,
      confirmed: Boolean(u.email_confirmed_at),
      last_sign_in_at: u.last_sign_in_at ?? null,
      mfa: (u.factors ?? []).some((f) => f.status === "verified"),
    }))
    .sort((a, b) => a.name.localeCompare(b.name) || a.email.localeCompare(b.email));
  return <TeamLive members={members} me={viewer.id} />;
}
