"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, MapPin, Pencil, Phone, Plus, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChipToggle, Choice, EmptyState, F, Modal, SearchBox, TextArea, TextInput, toast } from "@/components/platform/kit";
import { PageHeader, StatusBadge } from "@/components/platform/ui";
import { addSchoolNote, saveSchool } from "@/app/platform/(live)/actions";
import { SCHOOL_STATUSES } from "@/lib/domain/types";
import { fmtDay, fmtWhen } from "./format";
import type { NoteRow, SchoolRow } from "./types";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
type ReqLite = { id: string; school_id: string; requested_date: string; qty: number; status: string };

const blank = { name: "", address: "", area: "", principal: "", phone: "", email: "", students_needing_support: 0, preferred_qty: 0, delivery_days: [] as string[], instructions: "", status: "Lead" as SchoolRow["status"] };

function SchoolForm({ initial, onClose }: { initial?: SchoolRow; onClose: () => void }) {
  const router = useRouter();
  const [f, setF] = useState(initial ? { ...blank, ...initial } : blank);
  const [pending, start] = useTransition();
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((s) => ({ ...s, [k]: v }));
  const submit = () =>
    start(async () => {
      const res = await saveSchool({ ...f, id: initial?.id });
      if (!res.ok) return void toast.error(res.error);
      toast.success(initial ? "School updated" : "School added");
      router.refresh();
      onClose();
    });
  return (
    <Modal open onClose={onClose} title={initial ? `Edit ${initial.name}` : "Add a school"} description="Whole school details only. Never record individual students." wide
      footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={submit} disabled={pending}>{pending ? "Saving…" : "Save school"}</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <F label="School name" className="sm:col-span-2"><TextInput value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Government Higher Primary School, Gandhinagar" /></F>
        <F label="Address"><TextInput value={f.address} onChange={(e) => set("address", e.target.value)} /></F>
        <F label="Area / locality"><TextInput value={f.area} onChange={(e) => set("area", e.target.value)} placeholder="e.g. Gandhinagar" /></F>
        <F label="Principal / contact"><TextInput value={f.principal} onChange={(e) => set("principal", e.target.value)} /></F>
        <F label="Phone"><TextInput type="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} /></F>
        <F label="Email"><TextInput type="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></F>
        <F label="Pipeline status"><Choice value={f.status} onChange={(v) => set("status", v as SchoolRow["status"])} options={SCHOOL_STATUSES.map((s) => ({ value: s, label: s }))} /></F>
        <F label="Students who may need breakfast" hint="An estimate for the whole school."><TextInput type="number" min={0} value={f.students_needing_support} onChange={(e) => set("students_needing_support", Number(e.target.value))} /></F>
        <F label="Preferred breakfasts per delivery"><TextInput type="number" min={0} value={f.preferred_qty} onChange={(e) => set("preferred_qty", Number(e.target.value))} /></F>
        <F label="Delivery days" className="sm:col-span-2"><ChipToggle options={DAYS} value={f.delivery_days} onChange={(v) => set("delivery_days", v)} /></F>
        <F label="Delivery instructions" className="sm:col-span-2"><TextArea value={f.instructions} onChange={(e) => set("instructions", e.target.value)} placeholder="e.g. Gate 2, hand over to the staff room by 7:45 am" /></F>
      </div>
    </Modal>
  );
}

function SchoolDetail({ school, notes, requests, canRequest, onEdit, onClose }: { school: SchoolRow; notes: NoteRow[]; requests: ReqLite[]; canRequest: boolean; onEdit: () => void; onClose: () => void }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [pending, start] = useTransition();
  return (
    <Modal open onClose={onClose} title={school.name} description={[school.area, school.address].filter(Boolean).join(" · ") || undefined} wide
      footer={<>
        <Button variant="secondary" onClick={onEdit}><Pencil /> Edit</Button>
        {canRequest && <Link href={`/platform/requests?new=${school.id}`} className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-teal-900 px-5 text-sm font-semibold text-white">New request</Link>}
      </>}>
      <div className="grid gap-5">
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={school.status} />
          {school.delivery_days.length > 0 && <span className="text-xs text-ink-soft">Delivers {school.delivery_days.join(", ")}</span>}
        </div>
        <dl className="grid gap-3 rounded-2xl bg-[#F3F8F7] p-4 text-sm sm:grid-cols-2">
          <div><dt className="text-xs text-ink-soft">Principal / contact</dt><dd className="font-medium text-teal-950">{school.principal || "Not recorded"}</dd></div>
          <div><dt className="text-xs text-ink-soft">Phone / email</dt><dd className="font-medium text-teal-950">{[school.phone, school.email].filter(Boolean).join(" · ") || "Not recorded"}</dd></div>
          <div><dt className="text-xs text-ink-soft">Students who may need breakfast</dt><dd className="font-medium text-teal-950">{school.students_needing_support}</dd></div>
          <div><dt className="text-xs text-ink-soft">Preferred per delivery</dt><dd className="font-medium text-teal-950">{school.preferred_qty}</dd></div>
          {school.instructions && <div className="sm:col-span-2"><dt className="text-xs text-ink-soft">Delivery instructions</dt><dd className="font-medium text-teal-950">{school.instructions}</dd></div>}
        </dl>

        <section>
          <h3 className="text-sm font-semibold text-teal-950">Requests</h3>
          {requests.length === 0 ? <p className="mt-2 text-sm text-ink-soft">No requests yet.</p> : (
            <ul className="mt-2 divide-y divide-line rounded-2xl ring-1 ring-line">
              {requests.map((r) => (
                <li key={r.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                  <span>{fmtDay(r.requested_date)} · {r.qty} breakfasts</span>
                  <StatusBadge status={r.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h3 className="text-sm font-semibold text-teal-950">Meeting notes</h3>
          <div className="mt-2 flex gap-2">
            <TextInput value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add a note from a call or visit" />
            <Button
              disabled={pending || !note.trim()}
              onClick={() => start(async () => {
                const res = await addSchoolNote(school.id, note);
                if (!res.ok) return void toast.error(res.error);
                setNote("");
                toast.success("Note added");
                router.refresh();
              })}
            >Add</Button>
          </div>
          <ul className="mt-3 grid gap-2">
            {notes.map((n) => (
              <li key={n.id} className="rounded-xl bg-[#F3F8F7] px-4 py-3 text-sm">
                <p className="text-teal-950">{n.body}</p>
                <p className="mt-1 text-xs text-ink-soft">{n.author_name} · {fmtWhen(n.created_at)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Modal>
  );
}

export function SchoolsLive({ schools, notes, requests, canRequest }: { schools: SchoolRow[]; notes: NoteRow[]; requests: ReqLite[]; canRequest: boolean }) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [editing, setEditing] = useState<SchoolRow | "new" | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return schools.filter((x) => (!status || x.status === status) && (!s || `${x.name} ${x.area} ${x.address}`.toLowerCase().includes(s)));
  }, [schools, q, status]);
  const open = schools.find((s) => s.id === openId);

  return (
    <>
      <PageHeader title="Schools" description="Every school in the pilot pipeline, from first contact to active deliveries." actions={<Button onClick={() => setEditing("new")}><Plus /> Add school</Button>} />
      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_16rem]">
        <SearchBox value={q} onChange={setQ} placeholder="Search name or area" />
        <Choice value={status} onChange={setStatus} placeholder="All statuses" options={SCHOOL_STATUSES.map((s) => ({ value: s, label: s }))} />
      </div>
      {list.length === 0 ? (
        <EmptyState title={schools.length ? "No schools match" : "No schools yet"} body={schools.length ? "Try a different search or status." : "Add the first school you're speaking with."} action={!schools.length && <Button onClick={() => setEditing("new")}><Plus /> Add school</Button>} />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {list.map((s) => (
            <li key={s.id}>
              <button onClick={() => setOpenId(s.id)} className="h-full w-full cursor-pointer rounded-2xl bg-white p-5 text-left ring-1 ring-line transition-shadow hover:shadow-soft">
                <div className="flex items-start justify-between gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700"><Building2 className="size-5" /></span>
                  <StatusBadge status={s.status} />
                </div>
                <p className="mt-3 font-bold text-teal-950">{s.name}</p>
                <div className="mt-2 grid gap-1 text-xs text-ink-soft">
                  {s.area && <span className="flex items-center gap-1.5"><MapPin className="size-3.5" /> {s.area}</span>}
                  {s.phone && <span className="flex items-center gap-1.5"><Phone className="size-3.5" /> {s.phone}</span>}
                  <span className="flex items-center gap-1.5"><Users className="size-3.5" /> {s.students_needing_support} students may need breakfast</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
      {editing && <SchoolForm initial={editing === "new" ? undefined : editing} onClose={() => setEditing(null)} />}
      {open && !editing && (
        <SchoolDetail
          school={open}
          notes={notes.filter((n) => n.school_id === open.id)}
          requests={requests.filter((r) => r.school_id === open.id)}
          canRequest={canRequest}
          onEdit={() => setEditing(open)}
          onClose={() => setOpenId(null)}
        />
      )}
    </>
  );
}
