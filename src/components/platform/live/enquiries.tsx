"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState, Modal, SearchBox, Segmented, toast } from "@/components/platform/kit";
import { PageHeader } from "@/components/platform/ui";
import { setEnquiryStatus } from "@/app/platform/(live)/actions";
import { fmtWhen } from "./format";
import type { EnquiryRow } from "./types";

const STATUSES = ["New", "Contacted", "Closed"] as const;
type Filter = "New" | "Contacted" | "Closed" | "All";
const tone = { New: "bg-sun-100 text-sun-600", Contacted: "bg-sky-50 text-sky-700", Closed: "bg-slate-100 text-slate-600" };

export function EnquiriesLive({ enquiries }: { enquiries: EnquiryRow[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("New");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return enquiries.filter((e) => (filter === "All" || e.status === filter) && (!s || `${e.name} ${e.email} ${e.org ?? ""} ${e.type}`.toLowerCase().includes(s)));
  }, [enquiries, filter, q]);
  const open = enquiries.find((e) => e.id === openId);

  return (
    <>
      <PageHeader title="Enquiries" description="Messages from the website's contact and get-involved forms. The team is also emailed for each one." />
      <Segmented<Filter> value={filter} onChange={setFilter} className="mb-3" options={(["New", "Contacted", "Closed", "All"] as Filter[]).map((f) => ({ value: f, label: f, count: f === "All" ? enquiries.length : enquiries.filter((e) => e.status === f).length }))} />
      <div className="mb-4"><SearchBox value={q} onChange={setQ} placeholder="Search name, email or organisation" /></div>
      {list.length === 0 ? <EmptyState title="No enquiries here" body="Website form submissions appear here as soon as they're sent." /> : (
        <ul className="grid gap-2">
          {list.map((e) => (
            <li key={e.id}>
              <button onClick={() => setOpenId(e.id)} className="flex w-full cursor-pointer items-center gap-4 rounded-2xl bg-white p-4 text-left ring-1 ring-line hover:shadow-soft">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold text-teal-950">{e.name}{e.org ? ` · ${e.org}` : ""}</span>
                  <span className="block truncate text-xs text-ink-soft">{e.type} · {fmtWhen(e.created_at)}{e.message ? ` · ${e.message}` : ""}</span>
                </span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${tone[e.status]}`}>{e.status}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {open && (
        <Modal open onClose={() => setOpenId(null)} title={open.name} description={`${open.type} enquiry · ${fmtWhen(open.created_at)}`}
          footer={STATUSES.filter((s) => s !== open.status).map((s) => (
            <Button key={s} variant={s === "Closed" ? "secondary" : "primary"} disabled={pending} onClick={() => start(async () => {
              const res = await setEnquiryStatus(open.id, s);
              if (!res.ok) return void toast.error(res.error);
              toast.success(`Marked as ${s.toLowerCase()}`);
              router.refresh();
              setOpenId(null);
            })}>Mark {s.toLowerCase()}</Button>
          ))}>
          <div className="grid gap-4 text-sm">
            <div className="flex flex-wrap gap-2">
              <a href={`mailto:${open.email}?subject=${encodeURIComponent("Re: your enquiry to First Breakfast")}`} className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1.5 font-semibold text-teal-800 ring-1 ring-teal-100"><Mail className="size-4" /> {open.email}</a>
              {open.phone && <a href={`tel:${open.phone}`} className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1.5 font-semibold text-teal-800 ring-1 ring-teal-100"><Phone className="size-4" /> {open.phone}</a>}
            </div>
            {open.message && <p className="whitespace-pre-wrap rounded-2xl bg-[#F3F8F7] p-4 text-teal-950">{open.message}</p>}
            <dl className="grid gap-2">
              {Object.entries(open.details ?? {}).map(([k, v]) => (
                <div key={k} className="grid grid-cols-[10rem_1fr] gap-3"><dt className="text-ink-soft">{k}</dt><dd className="text-teal-950">{v}</dd></div>
              ))}
            </dl>
          </div>
        </Modal>
      )}
    </>
  );
}
