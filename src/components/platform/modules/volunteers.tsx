"use client";

import { useMemo, useState } from "react";
import { BellRing, CalendarDays, Check, Clock, MapPin, Pencil, Plus, ShieldAlert, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/primitives";
import { useStore } from "@/lib/store";
import { VOLUNTEER_ACTIVITIES, type Activity, type Volunteer, type VolunteerActivityType } from "@/lib/domain/types";
import { fmtDate, today, useLookup } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { Choice, ChipToggle, EmptyState, ExportButton, F, Modal, report, SearchBox, Segmented, TextArea, TextInput, Toggle } from "../kit";
import { PageHeader } from "../ui";

const AVAIL = ["Weekday mornings", "Weekday evenings", "Saturdays", "Sundays", "Flexible"];
type VDraft = Omit<Volunteer, "id"> & { id?: string };
const blankV = (): VDraft => ({ name: "", email: "", phone: "", area: "", availability: [], preferred: [], skills: "", registeredAt: today(), status: "Pending", safeguardingApproved: false });

function VolunteerForm({ initial, onClose }: { initial: VDraft | null; onClose: () => void }) {
  const save = useStore((s) => s.saveVolunteer);
  const [f, setF] = useState<VDraft>(initial ?? blankV());
  const set = <K extends keyof VDraft>(k: K, v: VDraft[K]) => setF((x) => ({ ...x, [k]: v }));
  return (
    <Modal open={!!initial} onClose={onClose} title={f.id ? "Edit volunteer" : "Add volunteer"} wide footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => report(save(f), "Volunteer saved") && onClose()}>Save volunteer</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <F label="Name"><TextInput value={f.name} onChange={(e) => set("name", e.target.value)} /></F>
        <F label="City / area"><TextInput value={f.area} onChange={(e) => set("area", e.target.value)} /></F>
        <F label="Email"><TextInput type="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></F>
        <F label="Phone"><TextInput type="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} /></F>
        <F label="Availability" className="sm:col-span-2"><ChipToggle options={AVAIL} value={f.availability} onChange={(v) => set("availability", v)} /></F>
        <F label="Preferred activities" className="sm:col-span-2"><ChipToggle options={VOLUNTEER_ACTIVITIES} value={f.preferred} onChange={(v) => set("preferred", v as VolunteerActivityType[])} /></F>
        <F label="Skills" className="sm:col-span-2"><TextArea rows={2} value={f.skills} onChange={(e) => set("skills", e.target.value)} /></F>
        <F label="Status"><Choice value={f.status} onChange={(v) => set("status", v as VDraft["status"])} options={["Pending", "Active", "Inactive"].map((x) => ({ value: x, label: x }))} /></F>
        <div className="flex items-center justify-between rounded-xl bg-[#F3F8F7] px-4 py-3">
          <span className="text-sm font-semibold">Safeguarding & school approval</span>
          <Toggle checked={f.safeguardingApproved} onChange={(v) => set("safeguardingApproved", v)} label="Safeguarding approved" />
        </div>
      </div>
    </Modal>
  );
}

type ADraft = Omit<Activity, "id" | "notified"> & { id?: string };
const blankA = (): ADraft => ({ type: "Packing", title: "", date: today(), start: "17:00", end: "18:30", location: "", batchId: null, assignments: [] });

function ActivityForm({ initial, onClose }: { initial: ADraft | null; onClose: () => void }) {
  const allVolunteers = useStore((s) => s.volunteers);
  const volunteers = useMemo(() => allVolunteers.filter((v) => v.status === "Active"), [allVolunteers]);
  const save = useStore((s) => s.saveActivity);
  const [f, setF] = useState<ADraft>(initial ?? blankA());
  const names = volunteers.map((v) => v.name);
  const selected = f.assignments.map((a) => volunteers.find((v) => v.id === a.volunteerId)?.name ?? "").filter(Boolean);
  return (
    <Modal open={!!initial} onClose={onClose} title={f.id ? "Edit activity" : "Create volunteer activity"} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => report(save(f), "Activity saved") && onClose()}>Save activity</Button></>}>
      <div className="grid gap-4">
        <div className="grid grid-cols-2 gap-3">
          <F label="Type"><Choice value={f.type} onChange={(v) => setF({ ...f, type: v as VolunteerActivityType })} options={VOLUNTEER_ACTIVITIES.map((x) => ({ value: x, label: x }))} /></F>
          <F label="Date"><TextInput type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></F>
        </div>
        <F label="Title"><TextInput value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} placeholder="e.g. Saturday packing session" /></F>
        <div className="grid grid-cols-2 gap-3">
          <F label="Start"><TextInput type="time" value={f.start} onChange={(e) => setF({ ...f, start: e.target.value })} /></F>
          <F label="End"><TextInput type="time" value={f.end} onChange={(e) => setF({ ...f, end: e.target.value })} /></F>
        </div>
        <F label="Location"><TextInput value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} /></F>
        <F label="Assign volunteers" hint={f.type === "Delivery" || f.type === "School coordination" ? "School visits require safeguarding approval." : undefined}>
          <ChipToggle
            options={names}
            value={selected}
            onChange={(v) => setF({ ...f, assignments: volunteers.filter((x) => v.includes(x.name)).map((x) => f.assignments.find((a) => a.volunteerId === x.id) ?? { volunteerId: x.id, attended: null, hours: 0 }) })}
          />
        </F>
      </div>
    </Modal>
  );
}

function ActivityCard({ a, onEdit }: { a: Activity; onEdit: () => void }) {
  const lookup = useLookup();
  const attend = useStore((s) => s.recordAttendance);
  const notify = useStore((s) => s.notifyActivity);
  const past = a.date <= today();
  const dur = (() => {
    const [h1, m1] = a.start.split(":").map(Number);
    const [h2, m2] = a.end.split(":").map(Number);
    return Math.max(0, (h2 * 60 + m2 - (h1 * 60 + m1)) / 60);
  })();
  return (
    <li className="rounded-2xl bg-white p-5 ring-1 ring-line">
      <div className="flex items-start justify-between gap-2">
        <div>
          <Badge tone="teal">{a.type}</Badge>
          <p className="mt-2 font-bold text-teal-950">{a.title}</p>
          <p className="mt-1 flex flex-wrap gap-x-3 text-xs text-ink-soft">
            <span className="inline-flex items-center gap-1"><CalendarDays className="size-3.5" />{fmtDate(a.date)}</span>
            <span className="inline-flex items-center gap-1"><Clock className="size-3.5" />{a.start} to {a.end}</span>
            {a.location && <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" />{a.location}</span>}
          </p>
        </div>
        <Button size="icon" variant="ghost" aria-label="Edit activity" onClick={onEdit}><Pencil /></Button>
      </div>
      <ul className="mt-4 grid gap-2">
        {a.assignments.length === 0 && <li className="text-sm text-ink-soft">No volunteers assigned.</li>}
        {a.assignments.map((x) => (
          <li key={x.volunteerId} className="flex items-center justify-between gap-2 rounded-xl bg-[#F3F8F7] px-3 py-2 text-sm">
            <span className="truncate">{lookup.volunteer(x.volunteerId)?.name}</span>
            {past ? (
              <span className="flex items-center gap-1.5">
                {x.attended && <span className="text-xs font-semibold text-teal-700">{x.hours} h</span>}
                <button aria-label="Attended" onClick={() => attend(a.id, x.volunteerId, true, dur)} className={cn("grid size-8 cursor-pointer place-items-center rounded-lg ring-1", x.attended === true ? "bg-teal-600 text-white ring-teal-600" : "bg-white ring-line")}><Check className="size-4" /></button>
                <button aria-label="Absent" onClick={() => attend(a.id, x.volunteerId, false, 0)} className={cn("grid size-8 cursor-pointer place-items-center rounded-lg ring-1", x.attended === false ? "bg-orange-500 text-white ring-orange-500" : "bg-white ring-line")}><X className="size-4" /></button>
              </span>
            ) : (
              <span className="text-xs text-ink-soft">Upcoming</span>
            )}
          </li>
        ))}
      </ul>
      {!past && (
        <Button size="sm" variant={a.notified ? "ghost" : "secondary"} disabled={a.notified || !a.assignments.length} className="mt-3 w-full" onClick={() => { notify(a.id); report({ ok: true }, `Reminder sent to ${a.assignments.length} volunteer(s)`); }}>
          <BellRing /> {a.notified ? "Reminder sent" : "Send reminder"}
        </Button>
      )}
    </li>
  );
}

export function VolunteersModule() {
  const volunteers = useStore((s) => s.volunteers);
  const activities = useStore((s) => s.activities);
  const [tab, setTab] = useState<"people" | "upcoming" | "past">("upcoming");
  const [q, setQ] = useState("");
  const [vEdit, setVEdit] = useState<VDraft | null>(null);
  const [aEdit, setAEdit] = useState<ADraft | null>(null);
  const t = today();

  const hoursBy = (id: string) => activities.flatMap((a) => a.assignments).filter((x) => x.volunteerId === id && x.attended).reduce((s, x) => s + x.hours, 0);
  const totalHours = activities.flatMap((a) => a.assignments).filter((x) => x.attended).reduce((s, x) => s + x.hours, 0);
  const upcoming = activities.filter((a) => a.date >= t).sort((a, b) => a.date.localeCompare(b.date));
  const past = activities.filter((a) => a.date < t).sort((a, b) => b.date.localeCompare(a.date));
  const people = volunteers.filter((v) => !q || `${v.name} ${v.area}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader
        title="Volunteers"
        description="Volunteers never see financial records. This module shows only people and activities."
        actions={
          <>
            <ExportButton filename="volunteer-hours.csv" rows={() => volunteers.map((v) => ({ name: v.name, area: v.area, status: v.status, safeguarding: v.safeguardingApproved ? "Approved" : "Pending", hours: hoursBy(v.id) }))} />
            {tab === "people" ? <Button size="sm" onClick={() => setVEdit(blankV())}><Plus /> Add volunteer</Button> : <Button size="sm" onClick={() => setAEdit(blankA())}><Plus /> New activity</Button>}
          </>
        }
      />
      <div className="mb-4 grid grid-cols-3 gap-2 sm:max-w-xl">
        <div className="rounded-xl bg-white px-3 py-2.5 ring-1 ring-line"><p className="text-xs text-ink-soft">Active</p><p className="text-xl font-extrabold">{volunteers.filter((v) => v.status === "Active").length}</p></div>
        <div className="rounded-xl bg-white px-3 py-2.5 ring-1 ring-line"><p className="text-xs text-ink-soft">Pending</p><p className="text-xl font-extrabold">{volunteers.filter((v) => v.status === "Pending").length}</p></div>
        <div className="rounded-xl bg-white px-3 py-2.5 ring-1 ring-line"><p className="text-xs text-ink-soft">Hours logged</p><p className="text-xl font-extrabold">{totalHours}</p></div>
      </div>
      <div className="mb-4 grid gap-3 md:grid-cols-[1fr_320px] md:items-center">
        <Segmented value={tab} onChange={setTab} options={[{ value: "upcoming", label: "Upcoming activities", count: upcoming.length }, { value: "past", label: "Past & attendance" }, { value: "people", label: "People", count: volunteers.length }]} />
        {tab === "people" && <SearchBox value={q} onChange={setQ} placeholder="Search volunteers" />}
      </div>

      {tab === "people" && (
        <ul className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
          {people.map((v) => (
            <li key={v.id}>
              <button onClick={() => setVEdit(v)} className="flex h-full w-full cursor-pointer gap-3 rounded-2xl bg-white p-4 text-left ring-1 ring-line hover:shadow-soft">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-teal-100 font-bold text-teal-800">{v.name.split(" ").pop()?.[0]}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate font-bold text-teal-950">{v.name}</span>
                    <Badge tone={v.status === "Active" ? "success" : v.status === "Pending" ? "warning" : "neutral"}>{v.status}</Badge>
                  </span>
                  <span className="mt-0.5 block text-sm text-ink-soft">{v.area} · {hoursBy(v.id)} h</span>
                  <span className="mt-2 flex flex-wrap gap-1">{v.preferred.slice(0, 3).map((p) => <span key={p} className="rounded-md bg-[#F3F8F7] px-2 py-0.5 text-[0.7rem] text-ink-soft">{p}</span>)}</span>
                  <span className={cn("mt-2 inline-flex items-center gap-1 text-xs font-semibold", v.safeguardingApproved ? "text-teal-700" : "text-amber-700")}>
                    {v.safeguardingApproved ? <ShieldCheck className="size-3.5" /> : <ShieldAlert className="size-3.5" />}
                    {v.safeguardingApproved ? "Cleared for school visits" : "Safeguarding pending"}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {tab !== "people" && ((tab === "upcoming" ? upcoming : past).length === 0 ? (
        <EmptyState title="No activities" action={<Button size="sm" onClick={() => setAEdit(blankA())}><Plus /> New activity</Button>} />
      ) : (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {(tab === "upcoming" ? upcoming : past).map((a) => <ActivityCard key={a.id} a={a} onEdit={() => setAEdit(a)} />)}
        </ul>
      ))}

      <VolunteerForm key={vEdit?.id ?? (vEdit ? "new" : "none")} initial={vEdit} onClose={() => setVEdit(null)} />
      <ActivityForm key={aEdit?.id ?? (aEdit ? "new" : "none")} initial={aEdit} onClose={() => setAEdit(null)} />
    </>
  );
}
