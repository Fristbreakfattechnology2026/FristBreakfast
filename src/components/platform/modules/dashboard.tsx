"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Building2, CalendarDays, ClipboardList, HandCoins, Package, Plus, Truck, Users, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { useAlerts } from "@/lib/alerts";
import { can, ROLE_LABEL, upcomingShortages } from "@/lib/domain/logic";
import { fmtDate, today, useLookup, useMetrics, useStock } from "@/lib/hooks";
import { inr, cn } from "@/lib/utils";
import { Progress, Stat } from "../kit";
import { NewRequestModal } from "./requests";

const tone = { info: "bg-sky-400", warning: "bg-amber-400", danger: "bg-orange-500" };

export function DashboardModule() {
  const role = useStore((s) => s.role);
  const userName = useStore((s) => s.userName);
  const requests = useStore((s) => s.requests);
  const deliveries = useStore((s) => s.deliveries);
  const packages = useStore((s) => s.packages);
  const products = useStore((s) => s.products);
  const volunteers = useStore((s) => s.volunteers);
  const activities = useStore((s) => s.activities);
  const m = useMetrics();
  const stock = useStock();
  const alerts = useAlerts();
  const lookup = useLookup();
  const [creating, setCreating] = useState(false);
  const t = today();
  const showFinance = can(role, "finance");
  const showOps = can(role, "requests");

  const upcoming = deliveries.filter((d) => d.date >= t && !["Delivered", "Partially delivered", "Failed / rescheduled"].includes(d.status)).concat();
  const plannedReqs = requests.filter((r) => r.date >= t && !["Cancelled", "Delivered"].includes(r.status)).sort((a, b) => a.date.localeCompare(b.date));
  const shortages = upcomingShortages(requests, packages, stock);
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const nextActs = activities.filter((a) => a.date >= t).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-teal-600">{ROLE_LABEL[role]}</p>
          <h2 className="text-2xl font-extrabold tracking-tight text-teal-950 sm:text-3xl">{greet}, {userName.replace("Demo ", "")}</h2>
          <p className="mt-1 text-sm text-ink-soft">{alerts.length ? `${alerts.length} things need attention today.` : "Everything is on track."}</p>
        </div>
        {showOps && <Button size="sm" onClick={() => setCreating(true)}><Plus /> New request</Button>}
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Stat label="Active schools" value={m.activeSchools} icon={Building2} />
        <Stat label="Breakfasts planned" value={m.planned} hint="Open + delivered requests" icon={ClipboardList} />
        <Stat label="Packed" value={m.prepared} icon={Package} />
        <Stat label="Delivered" value={m.delivered} hint="Confirmed by the school" tone="brand" icon={Truck} />
        <Stat label="Volunteer hours" value={m.volunteerHours} hint={`${volunteers.filter((v) => v.status === "Active").length} active volunteers`} icon={Users} />
        {showFinance ? (
          <Stat label="Total expenditure" value={inr(m.totalExpenditure)} hint={m.costPerBreakfast ? `₹${m.costPerBreakfast.toFixed(1)} per breakfast` : undefined} icon={Wallet} />
        ) : (
          <Stat label="Pending confirmations" value={m.pendingConfirmations} icon={HandCoins} tone={m.pendingConfirmations ? "warn" : "default"} />
        )}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl bg-white ring-1 ring-line lg:col-span-2">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h3 className="text-[0.95rem] font-bold">Upcoming breakfasts</h3>
            <Link href="/platform/demo/requests" className="text-sm font-semibold text-teal-700">All requests</Link>
          </div>
          {plannedReqs.length === 0 ? <p className="px-5 py-8 text-center text-sm text-ink-soft">No upcoming requests.</p> : (
            <ul className="divide-y divide-line">
              {plannedReqs.slice(0, 5).map((r) => (
                <li key={r.id} className="flex items-center gap-4 px-5 py-3.5">
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-teal-50 text-center leading-none">
                    <CalendarDays className="size-4 text-teal-500" />
                    <span className="mt-0.5 text-[0.68rem] font-bold text-teal-900">{fmtDate(r.date).replace(/^\w+, /, "")}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-teal-950">{lookup.school(r.schoolId)?.name}</span>
                    <span className="block text-xs text-ink-soft">{r.status}</span>
                  </span>
                  <span className="text-lg font-extrabold tabular-nums text-teal-950">{r.qty}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl bg-white ring-1 ring-line">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h3 className="text-[0.95rem] font-bold">Needs attention</h3>
            <span className="rounded-full bg-sun-100 px-2 py-0.5 text-xs font-bold text-sun-600">{alerts.length}</span>
          </div>
          {alerts.length === 0 ? <p className="px-5 py-8 text-center text-sm text-ink-soft">All clear.</p> : (
            <ul className="divide-y divide-line">
              {alerts.slice(0, 6).map((a) => (
                <li key={a.id}>
                  <Link href={a.href} className="flex gap-3 px-5 py-3.5 hover:bg-teal-50/40">
                    <span className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", tone[a.tone])} />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-teal-950">{a.title}</span>
                      <span className="block truncate text-xs text-ink-soft">{a.meta}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {showOps && (
          <section className="rounded-2xl bg-white ring-1 ring-line lg:col-span-2">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h3 className="text-[0.95rem] font-bold">Deliveries in motion</h3>
              <Link href="/platform/demo/deliveries" className="text-sm font-semibold text-teal-700">Open deliveries</Link>
            </div>
            <div className="grid grid-cols-3 divide-x divide-line">
              {[
                { l: "Ready to dispatch", v: deliveries.filter((d) => d.status === "Ready for dispatch").length },
                { l: "Awaiting confirmation", v: deliveries.filter((d) => d.status === "Dispatched").length },
                { l: "Partial / failed", v: deliveries.filter((d) => ["Partially delivered", "Failed / rescheduled"].includes(d.status)).length },
              ].map((x) => (
                <div key={x.l} className="px-4 py-5 text-center">
                  <p className="text-2xl font-extrabold text-teal-950">{x.v}</p>
                  <p className="mt-1 text-xs text-ink-soft">{x.l}</p>
                </div>
              ))}
            </div>
            {upcoming.length > 0 && <p className="border-t border-line px-5 py-3 text-xs text-ink-soft">Next: {lookup.school(upcoming[0].schoolId)?.name} on {fmtDate(upcoming[0].date)} · {upcoming[0].planned} packages</p>}
          </section>
        )}

        <section className="rounded-2xl bg-white ring-1 ring-line">
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <h3 className="text-[0.95rem] font-bold">Stock vs open requests</h3>
          </div>
          <ul className="grid gap-4 p-5">
            {shortages.map((s) => (
              <li key={s.productId} className="text-sm">
                <div className="flex justify-between"><span className="font-medium">{products.find((p) => p.id === s.productId)?.name}</span><span className={cn("font-semibold tabular-nums", s.shortage ? "text-orange-700" : "text-teal-700")}>{s.have}/{s.need}</span></div>
                <div className="mt-1.5"><Progress value={s.have} max={s.need} tone={s.shortage ? "warn" : "teal"} /></div>
              </li>
            ))}
          </ul>
          {can(role, "suppliers") && (
            <Link href="/platform/demo/suppliers" className="flex items-center justify-center gap-1.5 border-t border-line py-3 text-sm font-semibold text-teal-800 hover:bg-teal-50">
              Raise purchase request <ArrowRight className="size-4" />
            </Link>
          )}
        </section>

        {can(role, "volunteers") && (
          <section className="rounded-2xl bg-white ring-1 ring-line lg:col-span-3">
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h3 className="text-[0.95rem] font-bold">Next volunteer activities</h3>
              <Link href="/platform/demo/volunteers" className="text-sm font-semibold text-teal-700">Manage</Link>
            </div>
            <ul className="grid divide-y divide-line md:grid-cols-3 md:divide-x md:divide-y-0">
              {nextActs.map((a) => (
                <li key={a.id} className="px-5 py-4">
                  <p className="text-xs font-semibold text-teal-600">{a.type} · {fmtDate(a.date)}</p>
                  <p className="mt-1 font-semibold text-teal-950">{a.title}</p>
                  <p className="text-xs text-ink-soft">{a.assignments.length} assigned · {a.notified ? "reminder sent" : "reminder pending"}</p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <NewRequestModal open={creating} onClose={() => setCreating(false)} />
    </>
  );
}
