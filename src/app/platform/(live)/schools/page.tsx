import { Suspense } from "react";
import { canAny, getViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { LoadError, NoAccess, PageSkeleton } from "@/components/platform/live/server-bits";
import { SchoolsLive } from "@/components/platform/live/schools";
import type { NoteRow, SchoolRow } from "@/components/platform/live/types";

export const metadata = { title: "Schools" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Data />
    </Suspense>
  );
}

async function Data() {
  const viewer = (await getViewer())!;
  if (!canAny(viewer.roles, "schools")) return <NoAccess />;
  const supabase = await createClient();
  const [schools, notes, reqs, people] = await Promise.all([
    supabase.from("schools").select("*").order("name"),
    supabase.from("school_notes").select("id,school_id,body,created_at,author").order("created_at", { ascending: false }),
    supabase.from("school_requests").select("id,school_id,requested_date,qty,status").order("requested_date", { ascending: false }),
    supabase.from("profiles").select("id,full_name"),
  ]);
  if (schools.error) return <LoadError what="schools" />;
  const nameOf = new Map((people.data ?? []).map((p) => [p.id, p.full_name]));
  const noteRows: NoteRow[] = (notes.data ?? []).map((n) => ({ id: n.id, school_id: n.school_id, body: n.body, created_at: n.created_at, author_name: nameOf.get(n.author) ?? "Team member" }));
  return (
    <SchoolsLive
      schools={schools.data as SchoolRow[]}
      notes={noteRows}
      requests={(reqs.data ?? []) as { id: string; school_id: string; requested_date: string; qty: number; status: string }[]}
      canRequest={canAny(viewer.roles, "requests")}
    />
  );
}
