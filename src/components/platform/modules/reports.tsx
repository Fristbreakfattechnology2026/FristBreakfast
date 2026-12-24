"use client";

import { useMemo, useState } from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { periodFor, type Period } from "@/lib/domain/logic";
import { fmtDate, today, useLookup, useMetrics } from "@/lib/hooks";
import { inr } from "@/lib/utils";
import { downloadCSV, Segmented, Stat, TextInput, toast } from "../kit";
import { PageHeader } from "../ui";

type Kind = "week" | "month" | "quarter" | "custom";

export function ReportsModule() {
  const lookup = useLookup();
  const countingMethod = useStore((s) => s.settings.countingMethod);
  const [kind, setKind] = useState<Kind>("month");
  const [custom, setCustom] = useState<Period>({ from: today().slice(0, 8) + "01", to: today() });
  const period = useMemo(() => (kind === "custom" ? custom : periodFor(kind)), [kind, custom]);
  const m = useMetrics(period);

  const rows = [
    { metric: "Breakfast packages planned", value: m.planned },
    { metric: "Breakfast packages prepared", value: m.prepared },
    { metric: "Breakfast packages dispatched", value: m.dispatched },
    { metric: "Breakfast packages confirmed delivered", value: m.delivered },
    { metric: "Total schools served", value: m.schoolsServed },
    { metric: "Aggregate student reach", value: m.studentsReached },
    { metric: "Cost per breakfast (₹)", value: m.costPerBreakfast ? m.costPerBreakfast.toFixed(2) : "" },
    { metric: "Total expenditure (₹)", value: m.totalExpenditure },
    { metric: "Donated food value (₹)", value: m.donatedValue },
    { metric: "Volunteer hours", value: m.volunteerHours },
    { metric: "Delivery completion rate (%)", value: m.completionRate !== null ? (m.completionRate * 100).toFixed(0) : "" },
    { metric: "Food wastage (items)", value: m.wastage },
    { metric: "Average school feedback (1 to 5)", value: m.avgRating ? m.avgRating.toFixed(1) : "" },
  ];
  const funnel = [
    { label: "Planned", v: m.planned, note: "Never counted as impact" },
    { label: "Prepared", v: m.prepared },
    { label: "Dispatched", v: m.dispatched },
    { label: "Confirmed delivered", v: m.delivered, strong: true },
  ];
  const max = Math.max(1, ...funnel.map((f) => f.v));

  return (
    <>
      <PageHeader
        title="Impact reports"
        description="Generated automatically from verified operational records."
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={() => { downloadCSV(`impact-${period.from}-to-${period.to}.csv`, [...rows, ...m.perSchool.map((p) => ({ metric: `Delivered: ${lookup.school(p.schoolId)?.name}`, value: p.delivered }))]); toast.success("Report exported (opens in Excel)"); }}>Excel / CSV</Button>
            <Button size="sm" onClick={() => window.print()}><Printer /> PDF</Button>
          </>
        }
      />

      <div className="mb-4 grid gap-3 md:flex md:items-center md:justify-between print:hidden">
        <Segmented value={kind} onChange={setKind} options={[{ value: "week", label: "This week" }, { value: "month", label: "This month" }, { value: "quarter", label: "This quarter" }, { value: "custom", label: "Custom" }]} />
        {kind === "custom" && (
          <div className="grid grid-cols-2 gap-2">
            <TextInput type="date" aria-label="From" value={custom.from} onChange={(e) => setCustom({ ...custom, from: e.target.value })} />
            <TextInput type="date" aria-label="To" value={custom.to} onChange={(e) => setCustom({ ...custom, to: e.target.value })} />
          </div>
        )}
      </div>
      <p className="mb-4 text-sm text-ink-soft">Period: <strong className="text-teal-950">{fmtDate(period.from)} to {fmtDate(period.to)}</strong></p>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Breakfasts delivered" value={m.delivered} hint="Confirmed by the school only" tone="brand" />
        <Stat label="Schools served" value={m.schoolsServed} />
        <Stat label="Students reached" value={m.studentsReached} hint="Agreed counting method" />
        <Stat label="Cost per breakfast" value={m.costPerBreakfast ? `₹${m.costPerBreakfast.toFixed(1)}` : "Not set"} />
        <Stat label="Volunteer hours" value={m.volunteerHours} />
        <Stat label="Donated value" value={inr(m.donatedValue)} />
        <Stat label="Delivery completion" value={m.completionRate !== null ? `${Math.round(m.completionRate * 100)}%` : "Not set"} />
        <Stat label="Food wastage" value={m.wastage} hint={m.avgRating ? `Feedback ${m.avgRating.toFixed(1)}/5 (${m.feedbackCount})` : undefined} tone={m.wastage > 0 ? "warn" : "default"} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl bg-white p-5 ring-1 ring-line">
          <h3 className="text-[0.95rem] font-bold">Prepared → dispatched → confirmed</h3>
          <ul className="mt-4 grid gap-3">
            {funnel.map((f) => (
              <li key={f.label} className="grid grid-cols-[130px_1fr_48px] items-center gap-3 text-sm">
                <span className={f.strong ? "font-bold text-teal-950" : "text-ink-soft"}>{f.label}</span>
                <span className="h-3 overflow-hidden rounded-full bg-teal-50"><span className={`block h-full rounded-full ${f.strong ? "bg-teal-700" : f.label === "Planned" ? "bg-slate-300" : "bg-teal-400"}`} style={{ width: `${(f.v / max) * 100}%` }} /></span>
                <span className="text-right font-bold tabular-nums">{f.v}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 rounded-xl bg-[#F3F8F7] p-3 text-xs text-ink-soft">A planned breakfast is never counted as delivered.</p>
        </section>

        <section className="rounded-2xl bg-white p-5 ring-1 ring-line">
          <h3 className="text-[0.95rem] font-bold">Breakfasts delivered per school</h3>
          {m.perSchool.length === 0 ? <p className="mt-4 text-sm text-ink-soft">No confirmed deliveries in this period.</p> : (
            <ul className="mt-4 divide-y divide-line">
              {m.perSchool.sort((a, b) => b.delivered - a.delivered).map((p) => (
                <li key={p.schoolId} className="flex justify-between py-2.5 text-sm"><span>{lookup.school(p.schoolId)?.name}</span><strong className="tabular-nums">{p.delivered}</strong></li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-4 rounded-2xl bg-teal-50 p-5 text-sm text-ink-soft ring-1 ring-teal-100">
        <p className="font-bold text-teal-950">Student reach: counting method</p>
        <p className="mt-1">{countingMethod}</p>
      </section>
    </>
  );
}
