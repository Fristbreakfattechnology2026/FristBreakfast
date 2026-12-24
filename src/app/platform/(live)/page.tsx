import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Building2, CalendarClock, ClipboardList, Inbox } from "lucide-react";
import { canAny, getViewer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { StatusBadge } from "@/components/platform/ui";
import { PageSkeleton } from "@/components/platform/live/server-bits";
import { fmtDay, fmtWhen, todayIST } from "@/components/platform/live/format";

export const metadata = { title: "Dashboard" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Dashboard />
    </Suspense>
  );
}

function Stat({ label, value, hint, icon: Icon, href }: { label: string; value: number; hint: string; icon: React.ElementType; href: string }) {
  return (
    <Link href={href} className="group rounded-2xl bg-white p-4 ring-1 ring-line transition-shadow hover:shadow-soft sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-ink-soft">{label}</p>
        <Icon className="size-4 text-teal-500" />
      </div>
      <p className="mt-2 text-[1.625rem] font-extrabold leading-none tabular-nums text-teal-950">{value}</p>
      <p className="mt-2 text-xs text-ink-soft group-hover:text-teal-700">{hint}</p>
    </Link>
  );
}

function Panel({ title, href, children }: { title: string; href: string; children: React.ReactNode }) {
  return (
    <section className="rounded-2xl bg-white ring-1 ring-line">
      <div className="flex items-center justify-between border-b border-line px-5 py-4">
        <h3 className="text-[0.9375rem] font-semibold text-teal-950">{title}</h3>
        <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-teal-700">Open <ArrowRight className="size-3.5" /></Link>
      </div>
      {children}
    </section>
  );
}

const Empty = ({ text }: { text: string }) => <p className="px-5 py-8 text-center text-sm text-ink-soft">{text}</p>;

async function Dashboard() {
  const viewer = (await getViewer())!;
  const supabase = await createClient();
  const today = todayIST();
  const seeOps = canAny(viewer.roles, "requests");
  const seeEnq = canAny(viewer.roles, "enquiries");

  const [schools, requests, enquiries] = await Promise.all([
    seeOps ? supabase.from("schools").select("id,status") : Promise.resolve({ data: [] as { id: string; status: string }[] }),
    seeOps
      ? supabase.from("school_requests").select("id,status,requested_date,qty,schools(name)").neq("status", "Cancelled").order("requested_date")
      : Promise.resolve({ data: [] as never[] }),
    seeEnq ? supabase.from("enquiries").select("id,name,type,status,created_at").order("created_at", { ascending: false }).limit(50) : Promise.resolve({ data: [] as never[] }),
  ]);

  type Req = { id: string; status: string; requested_date: string; qty: number; schools: { name: string } | null };
  const reqs = (requests.data ?? []) as unknown as Req[];
  const toReview = reqs.filter((r) => r.status === "Submitted" || r.status === "Under review");
  const upcoming = reqs.filter((r) => r.requested_date >= today && !["Delivered", "Submitted", "Under review"].includes(r.status));
  const activeSchools = (schools.data ?? []).filter((s) => s.status === "Active" || s.status === "Approved for pilot").length;
  const enq = (enquiries.data ?? []) as { id: string; name: string; type: string; status: string; created_at: string }[];
  const newEnq = enq.filter((e) => e.status === "New");

  const first = viewer.name.split(" ")[0];
  return (
    <div className="grid gap-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-teal-950 sm:text-3xl">Good to see you, {first}.</h2>
        <p className="mt-1 text-sm text-ink-soft">Live data from the First Breakfast database · {fmtDay(today)}</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {seeOps && <Stat label="Requests to review" value={toReview.length} hint="Submitted or under review" icon={ClipboardList} href="/platform/requests" />}
        {seeOps && <Stat label="Upcoming breakfasts" value={upcoming.reduce((a, r) => a + r.qty, 0)} hint={`${upcoming.length} approved request(s)`} icon={CalendarClock} href="/platform/requests" />}
        {seeOps && <Stat label="Schools in the pilot" value={activeSchools} hint={`${(schools.data ?? []).length} school(s) in the pipeline`} icon={Building2} href="/platform/schools" />}
        {seeEnq && <Stat label="New enquiries" value={newEnq.length} hint="From the website" icon={Inbox} href="/platform/enquiries" />}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {seeOps && (
          <Panel title="Needs review" href="/platform/requests">
            {toReview.length === 0 ? <Empty text="No requests waiting for review." /> : (
              <ul className="divide-y divide-line">
                {toReview.slice(0, 6).map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-teal-950">{r.schools?.name ?? "School"}</span>
                      <span className="block text-xs text-ink-soft">{fmtDay(r.requested_date)} · {r.qty} breakfasts</span>
                    </span>
                    <StatusBadge status={r.status} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}
        {seeEnq && (
          <Panel title="Latest enquiries" href="/platform/enquiries">
            {enq.length === 0 ? <Empty text="No enquiries yet. Website form submissions appear here." /> : (
              <ul className="divide-y divide-line">
                {enq.slice(0, 6).map((e) => (
                  <li key={e.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-teal-950">{e.name}</span>
                      <span className="block text-xs text-ink-soft">{e.type} · {fmtWhen(e.created_at)}</span>
                    </span>
                    <span className={e.status === "New" ? "rounded-full bg-sun-100 px-2.5 py-0.5 text-xs font-bold text-sun-600" : "text-xs text-ink-soft"}>{e.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        )}
      </div>

      {!seeOps && !seeEnq && (
        <p className="rounded-2xl bg-white p-6 text-sm text-ink-soft ring-1 ring-line">
          The modules for your role are still being connected to the live database. You can explore them in the <Link href="/platform/demo" className="font-semibold text-teal-700">demo</Link> meanwhile.
        </p>
      )}
    </div>
  );
}
