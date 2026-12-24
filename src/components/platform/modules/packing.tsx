"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Check, ClipboardCheck, Package, Play, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { checkStock } from "@/lib/domain/logic";
import { CHECKLIST, type PackingBatch } from "@/lib/domain/types";
import { fmtDate, fmtDateTime, today, useLookup, useStock } from "@/lib/hooks";
import { ChipToggle, EmptyState, F, KV, Modal, Progress, report, Segmented, TextInput } from "../kit";
import { PageHeader, StatusBadge } from "../ui";
import { cn } from "@/lib/utils";

/** Plan a packing batch for an approved request: auto-calculates quantities and checks stock. */
export function PlanPackingModal({ requestId, onClose }: { requestId: string | null; onClose: () => void }) {
  const req = useStore((s) => s.requests.find((r) => r.id === requestId));
  const allVolunteers = useStore((s) => s.volunteers);
  const volunteers = useMemo(() => allVolunteers.filter((v) => v.status === "Active"), [allVolunteers]);
  const createBatch = useStore((s) => s.createBatch);
  const lookup = useLookup();
  const stock = useStock();
  const [date, setDate] = useState(today());
  const [vols, setVols] = useState<string[]>([]);
  if (!req) return null;
  const rows = checkStock(lookup.pkg(req.packageId), req.qty, stock);
  const short = rows.filter((r) => r.shortage > 0);
  const names = volunteers.map((v) => v.name);

  return (
    <Modal
      open={!!req}
      onClose={onClose}
      title="Plan packing batch"
      description={`${lookup.school(req.schoolId)?.name} · ${req.qty} breakfast packages for ${fmtDate(req.date)}`}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button
            onClick={() => {
              const ids = volunteers.filter((v) => vols.includes(v.name)).map((v) => v.id);
              if (report(createBatch(req.id, date, ids), "Packing batch created and volunteers assigned")) onClose();
            }}
          >
            Create batch
          </Button>
        </>
      }
    >
      <div className="grid gap-4">
        <div className="overflow-hidden rounded-xl ring-1 ring-line">
          <table className="w-full text-sm">
            <thead className="bg-[#F7FBFA] text-xs uppercase tracking-wide text-ink-soft">
              <tr><th className="px-3 py-2 text-left">Item</th><th className="px-3 py-2 text-right">Required</th><th className="px-3 py-2 text-right">In stock</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.productId}>
                  <td className="px-3 py-2.5">{lookup.product(r.productId)?.name}</td>
                  <td className="px-3 py-2.5 text-right font-bold tabular-nums">{r.required}</td>
                  <td className={cn("px-3 py-2.5 text-right tabular-nums", r.shortage ? "font-bold text-orange-700" : "text-ink-soft")}>{r.available}</td>
                </tr>
              ))}
              <tr className="bg-teal-50/60"><td className="px-3 py-2.5 font-semibold">Breakfast packages</td><td className="px-3 py-2.5 text-right font-extrabold">{req.qty}</td><td /></tr>
            </tbody>
          </table>
        </div>
        {short.length > 0 && (
          <p className="flex gap-2 rounded-xl bg-orange-50 p-3 text-sm text-orange-800 ring-1 ring-orange-200">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            Shortage: {short.map((s) => `${lookup.product(s.productId)?.name} (${s.shortage})`).join(", ")}. You can still plan the batch. Record procurement before packing day.
          </p>
        )}
        <F label="Packing date"><TextInput type="date" value={date} max={req.date} onChange={(e) => setDate(e.target.value)} /></F>
        <F label="Assign volunteers" hint="Active volunteers only.">
          <ChipToggle options={names} value={vols} onChange={setVols} />
        </F>
      </div>
    </Modal>
  );
}

function BatchDetail({ batch, onClose }: { batch: PackingBatch | null; onClose: () => void }) {
  const start = useStore((s) => s.startBatch);
  const toggle = useStore((s) => s.toggleChecklist);
  const complete = useStore((s) => s.completeBatch);
  const lookup = useLookup();
  const stock = useStock();
  const [packed, setPacked] = useState<number | "">("");
  const [waste, setWaste] = useState<Record<string, number>>({});
  if (!batch) return null;
  const pkg = lookup.pkg(batch.packageId);
  const rows = checkStock(pkg, batch.qty, stock);
  const checks = CHECKLIST.filter((c) => batch.checklist[c.key]).length;
  const editable = batch.status !== "Completed";

  return (
    <Modal open={!!batch} onClose={onClose} title={`${lookup.school(batch.schoolId)?.name}: ${batch.qty} packages`} description={`${batch.id} · packing on ${fmtDate(batch.date)}`} wide>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="grid content-start gap-4">
          <div className="flex items-center gap-2"><StatusBadge status={batch.status === "Completed" ? "Packed" : batch.status === "In progress" ? "Under review" : "Planned"} /><span className="text-sm text-ink-soft">{batch.status}</span></div>
          <dl className="grid grid-cols-2 gap-2">
            <KV label="Started">{fmtDateTime(batch.startedAt)}</KV>
            <KV label="Completed">{fmtDateTime(batch.completedAt)}</KV>
            <KV label="Volunteers">{batch.volunteerIds.map((v) => lookup.volunteer(v)?.name.replace("Volunteer ", "")).join(", ") || "Not set"}</KV>
            <KV label="Packed">{batch.status === "Completed" ? batch.packed : "Not set"}</KV>
          </dl>
          <div className="rounded-xl ring-1 ring-line">
            <p className="border-b border-line px-4 py-2.5 text-sm font-semibold">Items for this batch</p>
            <ul className="divide-y divide-line text-sm">
              {rows.map((r) => (
                <li key={r.productId} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <span>{lookup.product(r.productId)?.name}</span>
                  <span className="tabular-nums"><strong>{r.required}</strong>{editable && r.shortage > 0 && <span className="ml-2 text-orange-700">short {r.shortage}</span>}</span>
                </li>
              ))}
            </ul>
          </div>
          {batch.status === "Completed" && batch.wastage.length > 0 && (
            <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">Wastage recorded: {batch.wastage.map((w) => `${w.qty} × ${lookup.product(w.productId)?.name}`).join(", ")}</p>
          )}
        </div>

        <div className="grid content-start gap-4">
          <div className="rounded-xl ring-1 ring-line">
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <p className="text-sm font-semibold">Quality checklist</p>
              <span className="text-xs font-bold text-teal-700">{checks}/6</span>
            </div>
            <ul className="p-2">
              {CHECKLIST.map((c) => {
                const on = !!batch.checklist[c.key];
                return (
                  <li key={c.key}>
                    <button
                      disabled={!editable || batch.status === "Planned"}
                      onClick={() => toggle(batch.id, c.key)}
                      className="flex w-full cursor-pointer items-center gap-3 rounded-lg px-2 py-2.5 text-left text-sm disabled:cursor-not-allowed"
                    >
                      <span className={cn("grid size-6 shrink-0 place-items-center rounded-md ring-1", on ? "bg-teal-600 text-white ring-teal-600" : "bg-white ring-line")}>{on && <Check className="size-4" strokeWidth={3} />}</span>
                      <span className={on ? "text-teal-950" : "text-ink-soft"}>{c.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            {batch.status === "Planned" && <p className="border-t border-line px-4 py-2.5 text-xs text-ink-soft">Start packing to tick the checklist.</p>}
          </div>

          {batch.status === "Planned" && <Button size="lg" onClick={() => report({ ok: true }, "Packing started") && start(batch.id)}><Play /> Start packing</Button>}

          {batch.status === "In progress" && (
            <div className="grid gap-3 rounded-xl bg-[#F3F8F7] p-4">
              <F label="Packages actually packed"><TextInput type="number" inputMode="numeric" placeholder={String(batch.qty)} value={packed} onChange={(e) => setPacked(e.target.value === "" ? "" : Number(e.target.value))} /></F>
              <p className="text-xs font-semibold text-ink-soft">Wastage / damaged items (optional)</p>
              <div className="grid grid-cols-2 gap-2">
                {pkg?.items.map((i) => (
                  <F key={i.productId} label={lookup.product(i.productId)?.name ?? ""}>
                    <TextInput type="number" inputMode="numeric" min={0} value={waste[i.productId] ?? ""} onChange={(e) => setWaste((w) => ({ ...w, [i.productId]: Number(e.target.value) }))} />
                  </F>
                ))}
              </div>
              <Button
                size="lg"
                onClick={() => {
                  const r = complete(batch.id, packed === "" ? batch.qty : packed, Object.entries(waste).map(([productId, qty]) => ({ productId, qty })));
                  if (report(r, "Packing complete. Stock updated and delivery ready for dispatch.")) onClose();
                }}
              >
                <ClipboardCheck /> Complete packing
              </Button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

export function PackingModule() {
  const batches = useStore((s) => s.batches);
  const requests = useStore((s) => s.requests);
  const lookup = useLookup();
  const [tab, setTab] = useState<"active" | "toplan" | "done">("active");
  const [openId, setOpenId] = useState<string | null>(null);
  const [planId, setPlanId] = useState<string | null>(null);

  const toPlan = requests.filter((r) => r.status === "Approved").sort((a, b) => a.date.localeCompare(b.date));
  const list = useMemo(
    () =>
      batches
        .filter((b) => (tab === "done" ? b.status === "Completed" : b.status !== "Completed"))
        .sort((a, b) => (tab === "done" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date))),
    [batches, tab],
  );
  const current = batches.find((b) => b.id === openId) ?? null;

  return (
    <>
      <PageHeader title="Packing & preparation" description="Quantities are calculated from the package definition. Stock is deducted only when packing completes." />
      <Segmented
        className="mb-4"
        value={tab}
        onChange={setTab}
        options={[
          { value: "active", label: "Active batches", count: batches.filter((b) => b.status !== "Completed").length },
          { value: "toplan", label: "Ready to plan", count: toPlan.length },
          { value: "done", label: "Completed" },
        ]}
      />

      {tab === "toplan" ? (
        toPlan.length === 0 ? (
          <EmptyState title="Nothing waiting" body="Approved requests that still need a packing batch show here." />
        ) : (
          <ul className="grid gap-2.5 md:grid-cols-2">
            {toPlan.map((r) => (
              <li key={r.id} className="flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-line">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sun-100 text-sun-600"><Package className="size-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-bold text-teal-950">{lookup.school(r.schoolId)?.name} · {r.qty}</span>
                  <span className="block text-sm text-ink-soft">Deliver {fmtDate(r.date)}</span>
                </span>
                <Button size="sm" onClick={() => setPlanId(r.id)}>Plan</Button>
              </li>
            ))}
          </ul>
        )
      ) : list.length === 0 ? (
        <EmptyState title="No batches" body="Plan a batch from an approved request." />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {list.map((b) => {
            const checks = CHECKLIST.filter((c) => b.checklist[c.key]).length;
            return (
              <li key={b.id}>
                <button onClick={() => setOpenId(b.id)} className="flex h-full w-full cursor-pointer flex-col rounded-2xl bg-white p-5 text-left ring-1 ring-line transition-shadow hover:shadow-soft">
                  <span className="flex items-start justify-between gap-2">
                    <span>
                      <span className="block text-lg font-bold text-teal-950">{lookup.school(b.schoolId)?.name}</span>
                      <span className="block text-xs text-ink-soft">{b.id} · {fmtDate(b.date)}</span>
                    </span>
                    <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", b.status === "Completed" ? "bg-green-50 text-green-800" : b.status === "In progress" ? "bg-sun-100 text-sun-600" : "bg-slate-100 text-slate-700")}>{b.status}</span>
                  </span>
                  <span className="mt-4 flex items-end justify-between">
                    <span className="text-3xl font-extrabold tabular-nums text-teal-950">{b.status === "Completed" ? b.packed : b.qty}<span className="ml-1 text-sm font-medium text-ink-soft">{b.status === "Completed" ? "packed" : "to pack"}</span></span>
                    <span className="flex items-center gap-1 text-xs text-ink-soft"><Users className="size-3.5" />{b.volunteerIds.length}</span>
                  </span>
                  <span className="mt-4 grid gap-1.5">
                    <span className="flex justify-between text-xs text-ink-soft"><span>Quality checks</span><span>{checks}/6</span></span>
                    <Progress value={checks} max={6} tone={checks === 6 ? "dark" : "teal"} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <BatchDetail batch={current} onClose={() => setOpenId(null)} />
      <PlanPackingModal requestId={planId} onClose={() => setPlanId(null)} />
    </>
  );
}
