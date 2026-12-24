"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Choice, EmptyState, F, Modal, SearchBox, Segmented, TextArea, TextInput, toast } from "@/components/platform/kit";
import { PageHeader, StatusBadge } from "@/components/platform/ui";
import { createRequest, setRequestStatus } from "@/app/platform/(live)/actions";
import { nextRequestStatuses } from "@/lib/domain/logic";
import type { RequestStatus } from "@/lib/domain/types";
import { fmtDay, fmtWhen, todayIST } from "./format";
import type { PackageRow, RequestRow } from "./types";

type SchoolLite = { id: string; name: string; area: string; status: string; preferred_qty: number };
const ELIGIBLE = ["Approved for pilot", "Active"];

const TABS = {
  review: { label: "To review", match: (s: RequestStatus) => s === "Submitted" || s === "Under review" },
  upcoming: { label: "In progress", match: (s: RequestStatus) => ["Approved", "Scheduled", "Packed", "Dispatched"].includes(s) },
  done: { label: "Delivered", match: (s: RequestStatus) => s === "Delivered" },
  cancelled: { label: "Cancelled", match: (s: RequestStatus) => s === "Cancelled" },
  all: { label: "All", match: () => true },
} as const;
type Tab = keyof typeof TABS;

const ACTION_LABEL: Partial<Record<RequestStatus, string>> = {
  "Under review": "Start review",
  Approved: "Approve",
  Scheduled: "Mark scheduled",
  Packed: "Mark packed",
  Dispatched: "Mark dispatched",
  Delivered: "Confirm delivered",
  Cancelled: "Cancel request",
};

function NewRequest({ schools, packages, requests, preset, onClose }: { schools: SchoolLite[]; packages: PackageRow[]; requests: RequestRow[]; preset?: string; onClose: () => void }) {
  const router = useRouter();
  const eligible = schools.filter((s) => ELIGIBLE.includes(s.status));
  const presetSchool = schools.find((s) => s.id === preset);
  const [f, setF] = useState({
    school_id: presetSchool && ELIGIBLE.includes(presetSchool.status) ? presetSchool.id : "",
    requested_date: "",
    qty: presetSchool?.preferred_qty || 100,
    package_id: packages[0]?.id ?? "",
    special: "",
    comments: "",
  });
  const [pending, start] = useTransition();
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((s) => ({ ...s, [k]: v }));
  const dup = requests.find((r) => r.school_id === f.school_id && r.requested_date === f.requested_date && r.status !== "Cancelled");
  const pkg = packages.find((p) => p.id === f.package_id);

  return (
    <Modal open onClose={onClose} title="New breakfast request" description="Only schools approved for the pilot or active can receive breakfasts."
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button disabled={pending || !!dup} onClick={() => start(async () => {
          const res = await createRequest(f);
          if (!res.ok) return void toast.error(res.error);
          toast.success("Request submitted");
          router.replace("/platform/requests");
          router.refresh();
          onClose();
        })}>{pending ? "Submitting…" : "Submit request"}</Button></>}>
      {eligible.length === 0 ? (
        <p className="rounded-xl bg-sun-50 p-4 text-sm text-sun-600 ring-1 ring-sun-200">No schools are approved for the pilot yet. Set a school&apos;s status to <strong>Approved for pilot</strong> or <strong>Active</strong> in Schools first.</p>
      ) : (
        <div className="grid gap-4">
          <F label="School"><Choice value={f.school_id} onChange={(v) => { set("school_id", v); const s = schools.find((x) => x.id === v); if (s?.preferred_qty) set("qty", s.preferred_qty); }} placeholder="Choose a school" options={eligible.map((s) => ({ value: s.id, label: `${s.name}${s.area ? " · " + s.area : ""}` }))} /></F>
          <div className="grid gap-4 sm:grid-cols-2">
            <F label="Breakfast date"><TextInput type="date" min={todayIST()} value={f.requested_date} onChange={(e) => set("requested_date", e.target.value)} /></F>
            <F label="Breakfasts required"><TextInput type="number" min={1} value={f.qty} onChange={(e) => set("qty", Number(e.target.value))} /></F>
          </div>
          {dup && <p role="alert" className="rounded-xl bg-orange-50 px-4 py-3 text-sm font-medium text-orange-800 ring-1 ring-orange-200">This school already has a request for {fmtDay(dup.requested_date)} ({dup.status}). Choose another date.</p>}
          <F label="Breakfast package" hint={pkg ? pkg.items.map((i) => `${i.qty} × ${i.name}`).join(", ") : undefined}>
            <Choice value={f.package_id} onChange={(v) => set("package_id", v)} options={packages.map((p) => ({ value: p.id, label: p.name }))} />
          </F>
          {pkg && f.qty > 0 && (
            <div className="rounded-xl bg-[#F3F8F7] p-4 text-sm">
              <p className="font-semibold text-teal-950">Items needed</p>
              <ul className="mt-1 grid grid-cols-2 gap-x-4 text-ink-soft">{pkg.items.map((i) => <li key={i.name}>{i.name}: <strong className="text-teal-950">{i.qty * f.qty}</strong></li>)}</ul>
            </div>
          )}
          <F label="Special requirements"><TextInput value={f.special} onChange={(e) => set("special", e.target.value)} placeholder="e.g. deliver before 7:30 am" /></F>
          <F label="Comments"><TextArea value={f.comments} onChange={(e) => set("comments", e.target.value)} /></F>
        </div>
      )}
    </Modal>
  );
}

function RequestDetail({ r, onClose }: { r: RequestRow; onClose: () => void }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const next = nextRequestStatuses(r.status);
  const move = (to: RequestStatus) =>
    start(async () => {
      const res = await setRequestStatus(r.id, r.status, to);
      if (!res.ok) return void toast.error(res.error);
      toast.success(`Request ${to.toLowerCase()}`);
      router.refresh();
      onClose();
    });
  return (
    <Modal open onClose={onClose} title={r.school_name} description={`${fmtDay(r.requested_date)} · ${r.qty} breakfasts`}
      footer={next.length > 0 && next.map((s) => (
        <Button key={s} variant={s === "Cancelled" ? "secondary" : "primary"} disabled={pending} onClick={() => move(s)}>{ACTION_LABEL[s] ?? s}</Button>
      ))}>
      <div className="grid gap-5">
        <div className="flex flex-wrap items-center gap-2"><StatusBadge status={r.status} /><span className="text-xs text-ink-soft">{r.package_name}</span></div>
        {(r.special || r.comments) && (
          <dl className="grid gap-3 rounded-2xl bg-[#F3F8F7] p-4 text-sm">
            {r.special && <div><dt className="text-xs text-ink-soft">Special requirements</dt><dd className="text-teal-950">{r.special}</dd></div>}
            {r.comments && <div><dt className="text-xs text-ink-soft">Comments</dt><dd className="text-teal-950">{r.comments}</dd></div>}
          </dl>
        )}
        {r.status === "Dispatched" && <p className="rounded-xl bg-sun-50 p-3 text-xs text-sun-600 ring-1 ring-sun-200">Only confirm delivery once the school has confirmed receipt. Planned breakfasts never count as delivered.</p>}
        <section>
          <h3 className="text-sm font-semibold text-teal-950">History</h3>
          <ol className="mt-3 grid gap-3 border-l-2 border-teal-100 pl-5">
            {r.events.map((e, i) => (
              <li key={i} className="relative">
                <span className="absolute -left-[1.6rem] top-1 size-2.5 rounded-full bg-teal-500 ring-4 ring-white" />
                <p className="text-sm font-semibold text-teal-950">{e.status}</p>
                <p className="text-xs text-ink-soft">{e.by} · {fmtWhen(e.at)}</p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </Modal>
  );
}

export function RequestsLive({ requests, packages, schools }: { requests: RequestRow[]; packages: PackageRow[]; schools: SchoolLite[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const preset = params.get("new") ?? undefined;
  const [creating, setCreating] = useState(Boolean(preset));
  const [tab, setTab] = useState<Tab>("review");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return requests.filter((r) => TABS[tab].match(r.status) && (!s || r.school_name.toLowerCase().includes(s)));
  }, [requests, tab, q]);
  const open = requests.find((r) => r.id === openId);

  return (
    <>
      <PageHeader title="Breakfast requests" description="Each request moves through review, approval, packing and delivery. Every step is recorded." actions={<Button onClick={() => setCreating(true)}><Plus /> New request</Button>} />
      <Segmented<Tab> value={tab} onChange={setTab} className="mb-3" options={(Object.keys(TABS) as Tab[]).map((k) => ({ value: k, label: TABS[k].label, count: requests.filter((r) => TABS[k].match(r.status)).length }))} />
      <div className="mb-4"><SearchBox value={q} onChange={setQ} placeholder="Search by school" /></div>
      {list.length === 0 ? (
        <EmptyState title="Nothing here" body={requests.length ? "No requests in this view." : "Create the first breakfast request for an approved school."} />
      ) : (
        <ul className="grid gap-2">
          {list.map((r) => (
            <li key={r.id}>
              <button onClick={() => setOpenId(r.id)} className="flex w-full cursor-pointer items-center gap-4 rounded-2xl bg-white p-4 text-left ring-1 ring-line transition-shadow hover:shadow-soft">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700"><CalendarDays className="size-5" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-teal-950">{r.school_name}</span>
                  <span className="block text-xs text-ink-soft">{fmtDay(r.requested_date)} · {r.qty} breakfasts · {r.package_name}</span>
                </span>
                <StatusBadge status={r.status} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {creating && <NewRequest schools={schools} packages={packages} requests={requests} preset={preset} onClose={() => { setCreating(false); if (preset) router.replace("/platform/requests"); }} />}
      {open && <RequestDetail r={open} onClose={() => setOpenId(null)} />}
    </>
  );
}
