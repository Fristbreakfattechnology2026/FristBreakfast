"use client";

import { useMemo, useState } from "react";
import { ChevronRight, MapPin, MessageSquarePlus, Pencil, Phone, Plus, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { isConfirmed } from "@/lib/domain/logic";
import { SCHOOL_STATUSES, type School, type SchoolStatus } from "@/lib/domain/types";
import { fmtDate, fmtDateTime, today } from "@/lib/hooks";
import { Choice, ChipToggle, EmptyState, ExportButton, F, KV, Modal, report, SearchBox, Segmented, TextArea, TextInput } from "../kit";
import { PageHeader, StatusBadge } from "../ui";
import { NewRequestModal } from "./requests";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
type Draft = Omit<School, "id" | "notes"> & { id?: string };
const blank = (): Draft => ({
  name: "", address: "", area: "", contactName: "", principal: "", phone: "", email: "", studentsNeedingSupport: 0, preferredQty: 0,
  deliveryDays: [], instructions: "", status: "Lead", firstEngaged: today(), region: "Tiptur",
});

function SchoolForm({ initial, onClose }: { initial: Draft | null; onClose: () => void }) {
  const save = useStore((s) => s.saveSchool);
  const [f, setF] = useState<Draft>(initial ?? blank());
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setF((x) => ({ ...x, [k]: v }));
  return (
    <Modal
      open={!!initial}
      onClose={onClose}
      title={f.id ? `Edit ${f.name}` : "Add school"}
      description="Whole school details only, never individual students."
      wide
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={() => report(save(f), f.id ? "School updated" : "School added") && onClose()}>Save school</Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <F label="School name"><TextInput value={f.name} onChange={(e) => set("name", e.target.value)} /></F>
        <F label="Area / locality"><TextInput value={f.area} onChange={(e) => set("area", e.target.value)} /></F>
        <F label="School address" className="sm:col-span-2"><TextInput value={f.address} onChange={(e) => set("address", e.target.value)} /></F>
        <F label="Contact person"><TextInput value={f.contactName} onChange={(e) => set("contactName", e.target.value)} /></F>
        <F label="Principal / coordinator"><TextInput value={f.principal} onChange={(e) => set("principal", e.target.value)} /></F>
        <F label="Official phone"><TextInput type="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} /></F>
        <F label="Official email"><TextInput type="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></F>
        <F label="Students potentially needing support"><TextInput type="number" min={0} value={f.studentsNeedingSupport} onChange={(e) => set("studentsNeedingSupport", Number(e.target.value))} /></F>
        <F label="Preferred breakfast quantity"><TextInput type="number" min={0} value={f.preferredQty} onChange={(e) => set("preferredQty", Number(e.target.value))} /></F>
        <F label="Participation status"><Choice value={f.status} onChange={(v) => set("status", v as SchoolStatus)} options={SCHOOL_STATUSES.map((s) => ({ value: s, label: s }))} /></F>
        <F label="Date of first engagement"><TextInput type="date" value={f.firstEngaged} onChange={(e) => set("firstEngaged", e.target.value)} /></F>
        <F label="Preferred delivery days" className="sm:col-span-2"><ChipToggle options={DAYS} value={f.deliveryDays} onChange={(v) => set("deliveryDays", v)} /></F>
        <F label="Delivery instructions" className="sm:col-span-2"><TextArea rows={2} value={f.instructions} onChange={(e) => set("instructions", e.target.value)} /></F>
      </div>
    </Modal>
  );
}

function SchoolDetail({ school, onClose, onEdit }: { school: School | null; onClose: () => void; onEdit: (s: School) => void }) {
  const deliveries = useStore((s) => s.deliveries);
  const feedback = useStore((s) => s.feedback);
  const addNote = useStore((s) => s.addSchoolNote);
  const addFeedback = useStore((s) => s.addFeedback);
  const [note, setNote] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [requesting, setRequesting] = useState(false);
  if (!school) return null;
  const history = deliveries.filter((d) => d.schoolId === school.id).sort((a, b) => b.date.localeCompare(a.date));
  const delivered = history.filter(isConfirmed).reduce((s, d) => s + (d.delivered ?? 0), 0);
  const fb = feedback.filter((f) => f.schoolId === school.id);

  return (
    <>
      <Modal open={!!school} onClose={onClose} title={school.name} description={`${school.area} · ${school.region}`} wide>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="grid content-start gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={school.status} />
              <Button size="sm" variant="secondary" onClick={() => onEdit(school)}><Pencil /> Edit</Button>
              {["Active", "Approved for pilot"].includes(school.status) && <Button size="sm" onClick={() => setRequesting(true)}><Plus /> Request</Button>}
            </div>
            <dl className="grid grid-cols-2 gap-2">
              <KV label="Students needing support">{school.studentsNeedingSupport || "Not set"}</KV>
              <KV label="Agreed quantity">{school.preferredQty || "Not set"}</KV>
              <KV label="Delivery days">{school.deliveryDays.join(", ") || "Not set"}</KV>
              <KV label="Breakfasts delivered">{delivered}</KV>
              <KV label="Principal / coordinator">{school.principal || "Not set"}</KV>
              <KV label="First engaged">{fmtDate(school.firstEngaged)}</KV>
            </dl>
            <div className="grid gap-2 rounded-xl bg-[#F3F8F7] p-3 text-sm">
              <p className="flex items-center gap-2"><MapPin className="size-4 text-teal-600" />{school.address || "Not set"}</p>
              <p className="flex items-center gap-2"><Phone className="size-4 text-teal-600" />{school.contactName} · {school.phone || "Not set"}</p>
              {school.instructions && <p className="text-ink-soft">{school.instructions}</p>}
            </div>

            <div>
              <p className="text-sm font-semibold">Delivery history</p>
              {history.length === 0 ? (
                <p className="mt-2 text-sm text-ink-soft">No deliveries yet.</p>
              ) : (
                <ul className="mt-2 divide-y divide-line rounded-xl ring-1 ring-line">
                  {history.map((d) => (
                    <li key={d.id} className="flex items-center justify-between gap-2 px-3 py-2.5 text-sm">
                      <span>{fmtDate(d.date)}</span>
                      <span className="flex items-center gap-2"><strong className="tabular-nums">{d.delivered ?? d.dispatched ?? d.planned}</strong><StatusBadge status={d.status} /></span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="grid content-start gap-5">
            <div>
              <p className="text-sm font-semibold">Conversations & meeting notes</p>
              <div className="mt-2 flex gap-2">
                <TextInput value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note…" />
                <Button size="icon" aria-label="Add note" onClick={() => { if (note.trim()) { addNote(school.id, note.trim()); setNote(""); } }}><MessageSquarePlus /></Button>
              </div>
              <ul className="mt-3 grid gap-2">
                {school.notes.map((n) => (
                  <li key={n.id} className="rounded-xl bg-[#F3F8F7] p-3 text-sm">
                    <p>{n.text}</p>
                    <p className="mt-1 text-xs text-ink-soft">{n.author} · {fmtDateTime(n.at)}</p>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-sm font-semibold">School feedback</p>
              <div className="mt-2 grid gap-2 rounded-xl ring-1 ring-line p-3">
                <div className="flex gap-1" role="radiogroup" aria-label="Rating">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} role="radio" aria-checked={rating === n} aria-label={`${n} stars`} onClick={() => setRating(n)} className="cursor-pointer p-1">
                      <Star className={n <= rating ? "size-6 fill-sun-400 text-sun-400" : "size-6 text-slate-300"} />
                    </button>
                  ))}
                </div>
                <TextInput value={comment} onChange={(e) => setComment(e.target.value)} placeholder="What did the school say?" />
                <Button size="sm" variant="secondary" onClick={() => { addFeedback({ schoolId: school.id, date: today(), rating: rating as 1, comment }); setComment(""); report({ ok: true }, "Feedback recorded"); }}>Record feedback</Button>
              </div>
              <ul className="mt-3 grid gap-2">
                {fb.map((f) => (
                  <li key={f.id} className="rounded-xl bg-[#F3F8F7] p-3 text-sm">
                    <p className="text-sun-500">{"★".repeat(f.rating)}<span className="text-slate-300">{"★".repeat(5 - f.rating)}</span></p>
                    <p className="mt-1">{f.comment}</p>
                    <p className="mt-1 text-xs text-ink-soft">{fmtDate(f.date)}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Modal>
      <NewRequestModal open={requesting} onClose={() => setRequesting(false)} schoolId={school.id} />
    </>
  );
}

export function SchoolsModule() {
  const schools = useStore((s) => s.schools);
  const deliveries = useStore((s) => s.deliveries);
  const [filter, setFilter] = useState<"all" | "active" | "pipeline" | "inactive">("all");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Draft | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);

  const pipeline: SchoolStatus[] = ["Lead", "Contacted", "Meeting scheduled", "Assessment in progress", "Approved for pilot"];
  const list = useMemo(
    () =>
      schools
        .filter((s) => (filter === "all" ? true : filter === "active" ? s.status === "Active" : filter === "pipeline" ? pipeline.includes(s.status) : ["Temporarily paused", "Closed"].includes(s.status)))
        .filter((s) => !q || `${s.name} ${s.area}`.toLowerCase().includes(q.toLowerCase())),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [schools, filter, q],
  );
  const deliveredBy = (id: string) => deliveries.filter((d) => d.schoolId === id && isConfirmed(d)).reduce((s, d) => s + (d.delivered ?? 0), 0);
  const current = schools.find((s) => s.id === openId) ?? null;

  return (
    <>
      <PageHeader
        title="Schools"
        description="Whole school records only. No individual student data is stored."
        actions={
          <>
            <ExportButton filename="schools.csv" rows={() => schools.map((s) => ({ id: s.id, name: s.name, area: s.area, status: s.status, students_needing_support: s.studentsNeedingSupport, agreed_qty: s.preferredQty, delivery_days: s.deliveryDays.join(" "), breakfasts_delivered: deliveredBy(s.id) }))} />
            <Button size="sm" onClick={() => setEditing(blank())}><Plus /> Add school</Button>
          </>
        }
      />

      {/* Pipeline funnel */}
      <div className="mb-4 -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
        {SCHOOL_STATUSES.map((st) => (
          <div key={st} className="min-w-[7.5rem] shrink-0 rounded-xl bg-white px-3 py-2.5 ring-1 ring-line">
            <p className="truncate text-[0.7rem] text-ink-soft">{st}</p>
            <p className="text-xl font-extrabold text-teal-950">{schools.filter((s) => s.status === st).length}</p>
          </div>
        ))}
      </div>

      <div className="mb-4 grid gap-3 md:grid-cols-[1fr_320px] md:items-center">
        <Segmented value={filter} onChange={setFilter} options={[{ value: "all", label: "All", count: schools.length }, { value: "active", label: "Active" }, { value: "pipeline", label: "Pipeline" }, { value: "inactive", label: "Paused / closed" }]} />
        <SearchBox value={q} onChange={setQ} placeholder="Search schools" />
      </div>

      {list.length === 0 ? (
        <EmptyState title="No schools match" />
      ) : (
        <ul className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
          {list.map((s) => (
            <li key={s.id}>
              <button onClick={() => setOpenId(s.id)} className="flex h-full w-full cursor-pointer flex-col rounded-2xl bg-white p-4 text-left ring-1 ring-line transition-shadow hover:shadow-soft">
                <span className="flex items-start justify-between gap-2">
                  <span className="min-w-0">
                    <span className="block truncate font-bold text-teal-950">{s.name}</span>
                    <span className="mt-0.5 flex items-center gap-1 text-sm text-ink-soft"><MapPin className="size-3.5" />{s.area}</span>
                  </span>
                  <StatusBadge status={s.status} />
                </span>
                <span className="mt-3 grid grid-cols-3 gap-2 text-xs">
                  <span className="rounded-lg bg-[#F3F8F7] px-2 py-1.5"><span className="block text-ink-soft">Need</span><strong className="text-sm text-teal-950">{s.studentsNeedingSupport || "Not set"}</strong></span>
                  <span className="rounded-lg bg-[#F3F8F7] px-2 py-1.5"><span className="block text-ink-soft">Agreed</span><strong className="text-sm text-teal-950">{s.preferredQty || "Not set"}</strong></span>
                  <span className="rounded-lg bg-[#F3F8F7] px-2 py-1.5"><span className="block text-ink-soft">Delivered</span><strong className="text-sm text-teal-950">{deliveredBy(s.id)}</strong></span>
                </span>
                <span className="mt-3 flex items-center justify-between text-xs text-ink-soft">
                  <span>{s.deliveryDays.join(" · ") || "No delivery days yet"}</span>
                  <ChevronRight className="size-4 text-slate-300" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <SchoolForm key={editing?.id ?? (editing ? "new" : "none")} initial={editing} onClose={() => setEditing(null)} />
      <SchoolDetail school={current} onClose={() => setOpenId(null)} onEdit={(s) => { setOpenId(null); setEditing(s); }} />
    </>
  );
}
