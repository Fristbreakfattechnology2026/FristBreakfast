"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, CheckCircle2, Clock, MapPin, Send, Truck, User, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import type { Delivery } from "@/lib/domain/types";
import { fmtDate, fmtDateTime, today, useLookup } from "@/lib/hooks";
import { Choice, EmptyState, ExportButton, F, KV, Modal, report, Segmented, TextArea, TextInput } from "../kit";
import { PageHeader, StatusBadge } from "../ui";
import { cn } from "@/lib/utils";

function DeliveryDetail({ d, onClose }: { d: Delivery | null; onClose: () => void }) {
  const allVolunteers = useStore((s) => s.volunteers);
  const update = useStore((s) => s.updateDelivery);
  const dispatch = useStore((s) => s.dispatchDelivery);
  const confirm = useStore((s) => s.confirmDelivery);
  const lookup = useLookup();
  const drivers = useMemo(() => allVolunteers.filter((v) => v.status === "Active" && v.safeguardingApproved), [allVolunteers]);
  const [qty, setQty] = useState<number | "">("");
  const [time, setTime] = useState("07:10");
  const [conf, setConf] = useState({ delivered: "" as number | "", confirmedBy: "", issue: "", comments: "" });
  if (!d) return null;
  const school = lookup.school(d.schoolId);

  return (
    <Modal open={!!d} onClose={onClose} title={`${school?.name} · ${fmtDate(d.date)}`} description={`${d.id} · ${d.planned} packages planned`} wide>
      <div className="grid gap-5 md:grid-cols-[1.2fr_1fr]">
        <div className="grid content-start gap-4">
          <StatusBadge status={d.status} />
          <dl className="grid grid-cols-2 gap-2">
            <KV label="Planned">{d.planned}</KV>
            <KV label="Dispatched">{d.dispatched ?? "Not set"}</KV>
            <KV label="Delivered (confirmed)">{d.delivered ?? "Not set"}</KV>
            <KV label="Dispatch time">{d.dispatchTime ?? "Not set"}</KV>
            <KV label="Driver / volunteer">{lookup.volunteer(d.volunteerId)?.name ?? "Not assigned"}</KV>
            <KV label="Vehicle">{d.vehicle || "Not set"}</KV>
          </dl>
          <p className="flex gap-2 rounded-xl bg-[#F3F8F7] p-3 text-sm text-ink-soft">
            <MapPin className="mt-0.5 size-4 shrink-0 text-teal-600" />
            <span><strong className="text-teal-950">{school?.address}</strong><br />{school?.instructions || "No delivery instructions"}</span>
          </p>
          {d.issue && <p className="flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800"><AlertTriangle className="mt-0.5 size-4 shrink-0" />{d.issue}</p>}

          {(d.status === "Ready for dispatch" || d.status === "Planned") && (
            <div className="grid gap-3 rounded-xl ring-1 ring-line p-4">
              <p className="text-sm font-semibold">Assign & dispatch</p>
              <div className="grid grid-cols-2 gap-3">
                <F label="Driver / volunteer" hint="Safeguarding approved only">
                  <Choice value={d.volunteerId ?? ""} onChange={(v) => update(d.id, { volunteerId: v || null })} placeholder="Choose" options={drivers.map((v) => ({ value: v.id, label: v.name }))} />
                </F>
                <F label="Vehicle"><TextInput value={d.vehicle} onChange={(e) => update(d.id, { vehicle: e.target.value })} placeholder="e.g. Scooter" /></F>
                <F label="Quantity dispatched"><TextInput type="number" inputMode="numeric" placeholder={String(d.planned)} value={qty} onChange={(e) => setQty(e.target.value === "" ? "" : Number(e.target.value))} /></F>
                <F label="Dispatch time"><TextInput type="time" value={time} onChange={(e) => setTime(e.target.value)} /></F>
              </div>
              <Button onClick={() => report(dispatch(d.id, qty === "" ? d.planned : qty, time), "Marked as dispatched")}><Send /> Record dispatch</Button>
            </div>
          )}

          {d.status === "Dispatched" && (
            <div className="grid gap-3 rounded-xl ring-1 ring-line p-4">
              <p className="text-sm font-semibold">Delivery confirmation</p>
              <div className="grid grid-cols-2 gap-3">
                <F label="Quantity received"><TextInput type="number" inputMode="numeric" placeholder={String(d.dispatched)} value={conf.delivered} onChange={(e) => setConf((c) => ({ ...c, delivered: e.target.value === "" ? "" : Number(e.target.value) }))} /></F>
                <F label="Confirmed by (school)"><TextInput value={conf.confirmedBy} onChange={(e) => setConf((c) => ({ ...c, confirmedBy: e.target.value }))} placeholder="Name / role" /></F>
              </div>
              <F label="Shortage or issue"><TextInput value={conf.issue} onChange={(e) => setConf((c) => ({ ...c, issue: e.target.value }))} /></F>
              <F label="Comments"><TextArea rows={2} value={conf.comments} onChange={(e) => setConf((c) => ({ ...c, comments: e.target.value }))} /></F>
              <div className="grid gap-2 sm:grid-cols-2">
                <Button onClick={() => report(confirm(d.id, { ...conf, delivered: conf.delivered === "" ? d.dispatched! : conf.delivered, failed: false }), "Delivery confirmed. Dashboard updated.") && onClose()}>
                  <CheckCircle2 /> Confirm received
                </Button>
                <Button variant="secondary" onClick={() => report(confirm(d.id, { ...conf, delivered: 0, failed: true, issue: conf.issue || "Delivery failed" }), "Recorded as failed. Request returned for replanning.") && onClose()}>
                  <XCircle /> Mark failed
                </Button>
              </div>
            </div>
          )}
        </div>

        <div>
          <p className="text-sm font-semibold">Timeline</p>
          <ol className="mt-3 grid gap-4 border-l-2 border-teal-100 pl-5">
            {[...d.history].reverse().map((h, i) => (
              <li key={i} className="relative">
                <span className="absolute -left-[1.6rem] top-1 size-3 rounded-full bg-teal-400 ring-4 ring-white" />
                <p className="text-sm font-semibold">{h.status}</p>
                <p className="text-xs text-ink-soft">{fmtDateTime(h.at)} · {h.by}</p>
              </li>
            ))}
            {d.confirmedAt && (
              <li className="relative">
                <span className="absolute -left-[1.6rem] top-1 size-3 rounded-full bg-green-500 ring-4 ring-white" />
                <p className="text-sm font-semibold">Confirmed by {d.confirmedBy}</p>
                <p className="text-xs text-ink-soft">{fmtDateTime(d.confirmedAt)}</p>
              </li>
            )}
          </ol>
        </div>
      </div>
    </Modal>
  );
}

type Tab = "ready" | "transit" | "done" | "issues";

export function DeliveriesModule() {
  const deliveries = useStore((s) => s.deliveries);
  const lookup = useLookup();
  const [tab, setTab] = useState<Tab>("ready");
  const [openId, setOpenId] = useState<string | null>(null);
  const t = today();

  const match = (d: Delivery, k: Tab) =>
    k === "ready" ? ["Planned", "Ready for dispatch"].includes(d.status) : k === "transit" ? d.status === "Dispatched" : k === "done" ? d.status === "Delivered" : ["Partially delivered", "Failed / rescheduled"].includes(d.status);
  const list = useMemo(() => deliveries.filter((d) => match(d, tab)).sort((a, b) => (tab === "done" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date))), [deliveries, tab]);
  const current = deliveries.find((d) => d.id === openId) ?? null;

  return (
    <>
      <PageHeader
        title="Deliveries"
        description="Only deliveries confirmed by the school count towards impact."
        actions={<ExportButton filename="deliveries.csv" rows={() => deliveries.map((d) => ({ id: d.id, date: d.date, school: lookup.school(d.schoolId)?.name, planned: d.planned, dispatched: d.dispatched, delivered: d.delivered, status: d.status, confirmed_by: d.confirmedBy, issue: d.issue }))} />}
      />
      <Segmented
        className="mb-4"
        value={tab}
        onChange={setTab}
        options={[
          { value: "ready", label: "To dispatch", count: deliveries.filter((d) => match(d, "ready")).length },
          { value: "transit", label: "Awaiting confirmation", count: deliveries.filter((d) => match(d, "transit")).length },
          { value: "done", label: "Delivered" },
          { value: "issues", label: "Partial / failed", count: deliveries.filter((d) => match(d, "issues")).length },
        ]}
      />
      {list.length === 0 ? (
        <EmptyState title="Nothing here" body={tab === "ready" ? "Completed packing batches create deliveries ready for dispatch." : undefined} />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {list.map((d) => {
            const overdue = d.status === "Dispatched" && d.date < t;
            return (
              <li key={d.id}>
                <button onClick={() => setOpenId(d.id)} className={cn("flex h-full w-full cursor-pointer flex-col rounded-2xl bg-white p-5 text-left ring-1 transition-shadow hover:shadow-soft", overdue ? "ring-amber-300" : "ring-line")}>
                  <span className="flex items-start justify-between gap-2">
                    <span>
                      <span className="block text-lg font-bold text-teal-950">{lookup.school(d.schoolId)?.name}</span>
                      <span className="block text-xs text-ink-soft">{d.id} · {fmtDate(d.date)}</span>
                    </span>
                    <StatusBadge status={d.status} />
                  </span>
                  <span className="mt-4 grid grid-cols-3 gap-2 text-center">
                    {[["Planned", d.planned], ["Dispatched", d.dispatched], ["Received", d.delivered]].map(([l, v]) => (
                      <span key={l as string} className="rounded-xl bg-[#F3F8F7] py-2">
                        <span className="block text-[0.68rem] text-ink-soft">{l}</span>
                        <span className={cn("block text-lg font-extrabold tabular-nums", l === "Received" && v !== null && (v as number) < d.planned ? "text-orange-700" : "text-teal-950")}>{v ?? "Not set"}</span>
                      </span>
                    ))}
                  </span>
                  <span className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
                    <span className="inline-flex items-center gap-1"><User className="size-3.5" />{lookup.volunteer(d.volunteerId)?.name ?? "Unassigned"}</span>
                    <span className="inline-flex items-center gap-1"><Clock className="size-3.5" />{d.dispatchTime ?? "Not set"}</span>
                    {d.vehicle && <span className="inline-flex items-center gap-1"><Truck className="size-3.5" />{d.vehicle}</span>}
                  </span>
                  {overdue && <span className="mt-3 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">Confirmation overdue</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <DeliveryDetail key={openId ?? "none"} d={current} onClose={() => setOpenId(null)} />
    </>
  );
}
