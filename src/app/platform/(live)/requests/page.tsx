import { Suspense } from "react";
import { canAny, getViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { LoadError, NoAccess, PageSkeleton } from "@/components/platform/live/server-bits";
import { RequestsLive } from "@/components/platform/live/requests";
import type { PackageRow, RequestRow } from "@/components/platform/live/types";
import type { RequestStatus } from "@/lib/domain/types";

export const metadata = { title: "Requests" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Data />
    </Suspense>
  );
}

async function Data() {
  const viewer = (await getViewer())!;
  if (!canAny(viewer.roles, "requests")) return <NoAccess />;
  const supabase = await createClient();
  const [reqs, events, pkgs, schools, people] = await Promise.all([
    supabase.from("school_requests").select("id,school_id,requested_date,qty,package_id,special,comments,status,created_at,schools(name,area),breakfast_packages(name)").order("requested_date", { ascending: false }),
    supabase.from("request_events").select("request_id,status,at,by_user").order("at"),
    supabase.from("breakfast_packages").select("id,name,active,breakfast_package_items(qty,products(name))").eq("active", true),
    supabase.from("schools").select("id,name,area,status,preferred_qty").order("name"),
    supabase.from("profiles").select("id,full_name"),
  ]);
  if (reqs.error) return <LoadError what="requests" />;

  const nameOf = new Map((people.data ?? []).map((p) => [p.id, p.full_name as string]));
  type Ev = { request_id: string; status: RequestStatus; at: string; by_user: string | null };
  const evByReq = new Map<string, RequestRow["events"]>();
  for (const e of (events.data ?? []) as Ev[]) {
    const list = evByReq.get(e.request_id) ?? [];
    list.push({ status: e.status, at: e.at, by: e.by_user ? nameOf.get(e.by_user) ?? "Team member" : "System" });
    evByReq.set(e.request_id, list);
  }
  type Raw = Omit<RequestRow, "school_name" | "school_area" | "package_name" | "events"> & { schools: { name: string; area: string } | null; breakfast_packages: { name: string } | null };
  const rows: RequestRow[] = ((reqs.data ?? []) as unknown as Raw[]).map(({ schools: s, breakfast_packages: p, ...r }) => ({
    ...r, school_name: s?.name ?? "School", school_area: s?.area ?? "", package_name: p?.name ?? "Package", events: evByReq.get(r.id) ?? [],
  }));
  type RawPkg = { id: string; name: string; breakfast_package_items: { qty: number; products: { name: string } | null }[] };
  const packages: PackageRow[] = ((pkgs.data ?? []) as unknown as RawPkg[]).map((p) => ({ id: p.id, name: p.name, items: p.breakfast_package_items.map((i) => ({ name: i.products?.name ?? "Item", qty: i.qty })) }));

  return <RequestsLive requests={rows} packages={packages} schools={(schools.data ?? []) as { id: string; name: string; area: string; status: string; preferred_qty: number }[]} />;
}
