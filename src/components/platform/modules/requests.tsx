"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, ChevronRight, Package, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { checkStock, nextRequestStatuses } from "@/lib/domain/logic";
import type { BreakfastRequest, RequestStatus } from "@/lib/domain/types";
import { fmtDate, fmtDateTime, today, useLookup, useStock } from "@/lib/hooks";
import { Choice, EmptyState, ExportButton, F, KV, Modal, report, SearchBox, Segmented, TextArea, TextInput } from "../kit";
import { PageHeader, StatusBadge } from "../ui";
import { PlanPackingModal } from "./packing";

type Tab = "open" | "upcoming" | "done" | "cancelled" | "all";
const OPEN: RequestStatus[] = ["Submitted", "Under review"];
const UPCOMING: RequestStatus[] = ["Approved", "Scheduled", "Packed", "Dispatched"];

export function NewRequestModal({ open, onClose, schoolId }: { open: boolean; onClose: () => void; schoolId?: string }) {
  const schools = useStore((s) => s.schools);
  const allPackages = useStore((s) => s.packages);
  const packages = useMemo(() => allPackages.filter((p) => p.active), [allPackages]);
  const createRequest = useStore((s) => s.createRequest);
  const stock = useStock();
  const blank = { schoolId: schoolId ?? "", date: today(), qty: 100, packageId: packages[0]?.id ?? "", special: "", comments: "" };
  const [form, setForm] = useState(blank);
  const [dupWarning, setDupWarning] = useState("");
  const set = (k: keyof typeof form, v: string | number) => {
    setForm((f) => ({ ...f, [k]: v }));
    setDupWarning("");
  };
  const lookup = useLookup();
  const reqs = checkStock(lookup.pkg(form.packageId), form.qty, stock);
  const eligible = schools.filter((s) => ["Active", "Approved for pilot"].includes(s.status));

  const submit = (allowDuplicate = false) => {
    const r = createRequest(form, { allowDuplicate });
    if (!r.ok && r.error.startsWith("Possible duplicate")) return setDupWarning(r.error);
    if (report(r, "Request submitted. The operations coordinator has been notified.")) {
      setForm(blank);
      onClose();
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New breakfast request"
      description="Enter on behalf of a school. Whole school numbers only."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          {dupWarning ? <Button variant="accent" onClick={() => submit(true)}>Submit anyway</Button> : <Button onClick={() => submit()}>Submit request</Button>}
        </>
      }
    >
      <div className="grid gap-4">
        <F label="School">
          <Choice value={form.schoolId} onChange={(v) => set("schoolId", v)} placeholder="Choose a school" options={eligible.map((s) => ({ value: s.id, label: `${s.name} · ${s.area}` }))} />
        </F>
        <div className="grid grid-cols-2 gap-3">
          <F label="Requested date"><TextInput type="date" value={form.date} min={today()} onChange={(e) => set("date", e.target.value)} /></F>
          <F label="Breakfasts required"><TextInput type="number" inputMode="numeric" min={1} value={form.qty} onChange={(e) => set("qty", Number(e.target.value))} /></F>
        </div>
        <F label="Breakfast package">
          <Choice value={form.packageId} onChange={(v) => set("packageId", v)} options={packages.map((p) => ({ value: p.id, label: `${p.name} (${p.region})` }))} />
        </F>
        {reqs.length > 0 && (
          <div className="rounded-xl bg-[#F3F8F7] p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Calculated requirement</p>
            <ul className="mt-2 grid gap-1.5 text-sm">
              {reqs.map((r) => (
                <li key={r.productId} className="flex justify-between">
                  <span>{lookup.product(r.productId)?.name}</span>
                  <span className={r.shortage ? "font-semibold text-orange-700" : "font-semibold text-teal-900"}>
                    {r.required} {r.shortage > 0 && `· short ${r.shortage}`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <F label="Special operational requirements"><TextInput value={form.special} onChange={(e) => set("special", e.target.value)} placeholder="e.g. deliver before 7:30 am" /></F>
        <F label="Additional comments"><TextArea value={form.comments} onChange={(e) => set("comments", e.target.value)} /></F>
        {dupWarning && (
          <p className="flex gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-800 ring-1 ring-amber-200">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" /> {dupWarning}
          </p>
        )}
      </div>
    </Modal>
  );
}

function RequestDetail({ req, onClose, onPlan }: { req: BreakfastRequest | null; onClose: () => void; onPlan: (id: string) => void }) {
  const setStatus = useStore((s) => s.setRequestStatus);
  const lookup = useLookup();
  const stock = useStock();
  const [note, setNote] = useState("");
  if (!req) return null;
  const school = lookup.school(req.schoolId);
  const reqs = checkStock(lookup.pkg(req.packageId), req.qty, stock);
  const next = nextRequestStatuses(req.status).filter((s) => !["Scheduled", "Packed", "Dispatched", "Delivered"].includes(s));

  return (
    <Modal open={!!req} onClose={onClose} title={`${school?.name} · ${req.qty} breakfasts`} description={`${req.id} · requested for ${fmtDate(req.date)}`} wide>
      <div className="grid gap-5 md:grid-cols-[1.2fr_1fr]">
        <div className="grid content-start gap-4">
          <div className="flex items-center gap-2"><StatusBadge status={req.status} /></div>
          <dl className="grid grid-cols-2 gap-2">
            <KV label="Package">{lookup.pkg(req.packageId)?.name}</KV>
            <KV label="Area">{school?.area}</KV>
            <KV label="Special requirements">{req.special || "Not set"}</KV>
            <KV label="Comments">{req.comments || "Not set"}</KV>
          </dl>
          <div className="rounded-xl ring-1 ring-line">
            <p className="border-b border-line px-4 py-2.5 text-sm font-semibold">Stock check</p>
            <ul className="divide-y divide-line text-sm">
              {reqs.map((r) => (
                <li key={r.productId} className="flex items-center justify-between px-4 py-2.5">
                  <span>{lookup.product(r.productId)?.name}</span>
                  <span className="tabular-nums">
                    <span className="text-ink-soft">{r.available} in stock · need </span>
                    <strong className={r.shortage ? "text-orange-700" : "text-teal-900"}>{r.required}</strong>
                  </span>
                </li>
              ))}
            </ul>
            {reqs.some((r) => r.shortage) && (
              <Link href="/platform/demo/suppliers" className="flex items-center justify-between border-t border-line bg-orange-50 px-4 py-2.5 text-sm font-semibold text-orange-800">
                Shortage: raise a purchase request <ArrowRight className="size-4" />
              </Link>
            )}
          </div>

          {(next.length > 0 || req.status === "Approved") && (
            <div className="grid gap-3 rounded-xl bg-[#F3F8F7] p-4">
              <p className="text-sm font-semibold">Next step</p>
              {req.status !== "Approved" && <TextInput placeholder="Optional note (e.g. confirmed by phone)" value={note} onChange={(e) => setNote(e.target.value)} />}
              <div className="flex flex-wrap gap-2">
                {req.status === "Approved" && (
                  <Button onClick={() => onPlan(req.id)}><Package /> Plan packing</Button>
                )}
                {next.map((s) => (
                  <Button
                    key={s}
                    variant={s === "Cancelled" ? "secondary" : "primary"}
                    onClick={() => report(setStatus(req.id, s, note || undefined), `Request moved to ${s}`) && setNote("")}
                  >
                    {s === "Cancelled" ? "Cancel request" : `Mark ${s.toLowerCase()}`}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div>
          <p className="text-sm font-semibold">Timeline</p>
          <ol className="mt-3 grid gap-4 border-l-2 border-teal-100 pl-5">
            {[...req.history].reverse().map((h, i) => (
              <li key={i} className="relative">
                <span className="absolute -left-[1.6rem] top-1 size-3 rounded-full bg-teal-400 ring-4 ring-white" />
                <p className="text-sm font-semibold text-teal-950">{h.status}</p>
                <p className="text-xs text-ink-soft">{fmtDateTime(h.at)} · {h.by}</p>
                {h.note && <p className="mt-1 text-xs text-ink-soft">“{h.note}”</p>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </Modal>
  );
}

export function RequestsModule() {
  const requests = useStore((s) => s.requests);
  const lookup = useLookup();
  const [tab, setTab] = useState<Tab>("open");
  const [q, setQ] = useState("");
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [planId, setPlanId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const byTab = (r: BreakfastRequest) =>
      tab === "all" ? true : tab === "open" ? OPEN.includes(r.status) : tab === "upcoming" ? UPCOMING.includes(r.status) : tab === "done" ? r.status === "Delivered" : r.status === "Cancelled";
    return requests
      .filter(byTab)
      .filter((r) => !q || `${lookup.school(r.schoolId)?.name} ${r.id}`.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => (tab === "done" ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)));
  }, [requests, tab, q, lookup]);

  const count = (f: (r: BreakfastRequest) => boolean) => requests.filter(f).length;
  const current = requests.find((r) => r.id === openId) ?? null;

  return (
    <>
      <PageHeader
        title="Breakfast requests"
        description="Every breakfast starts here: a school's need, reviewed and approved."
        actions={
          <>
            <ExportButton filename="requests.csv" rows={() => filtered.map((r) => ({ id: r.id, school: lookup.school(r.schoolId)?.name, date: r.date, qty: r.qty, status: r.status }))} />
            <Button size="sm" onClick={() => setCreating(true)}><Plus /> New request</Button>
          </>
        }
      />

      <div className="mb-4 grid gap-3 md:grid-cols-[1fr_320px] md:items-center">
        <Segmented
          value={tab}
          onChange={setTab}
          options={[
            { value: "open", label: "To review", count: count((r) => OPEN.includes(r.status)) },
            { value: "upcoming", label: "In progress", count: count((r) => UPCOMING.includes(r.status)) },
            { value: "done", label: "Delivered", count: count((r) => r.status === "Delivered") },
            { value: "cancelled", label: "Cancelled" },
            { value: "all", label: "All" },
          ]}
        />
        <SearchBox value={q} onChange={setQ} placeholder="Search school or ID" />
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No requests here" body="New school requests will appear in “To review”." action={<Button size="sm" onClick={() => setCreating(true)}><Plus /> New request</Button>} />
      ) : (
        <ul className="grid gap-2.5 lg:grid-cols-2">
          {filtered.map((r) => {
            const school = lookup.school(r.schoolId);
            return (
              <li key={r.id}>
                <button onClick={() => setOpenId(r.id)} className="flex w-full cursor-pointer items-center gap-4 rounded-2xl bg-white p-4 text-left ring-1 ring-line transition-shadow hover:shadow-soft">
                  <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-teal-50 text-center leading-tight">
                    <span className="text-[0.65rem] font-bold uppercase text-teal-600">{fmtDate(r.date).split(" ")[0].replace(",", "")}</span>
                    <span className="text-lg font-extrabold text-teal-950">{r.date.slice(8)}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate font-bold text-teal-950">{school?.name}</span>
                      <StatusBadge status={r.status} />
                    </span>
                    <span className="mt-1 flex items-center justify-between gap-2 text-sm text-ink-soft">
                      <span className="truncate">{r.id} · {school?.area}</span>
                      <span className="font-extrabold tabular-nums text-teal-950">{r.qty}</span>
                    </span>
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-slate-300" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <NewRequestModal open={creating} onClose={() => setCreating(false)} />
      <RequestDetail req={current} onClose={() => setOpenId(null)} onPlan={(id) => { setOpenId(null); setPlanId(id); }} />
      <PlanPackingModal requestId={planId} onClose={() => setPlanId(null)} />
    </>
  );
}
