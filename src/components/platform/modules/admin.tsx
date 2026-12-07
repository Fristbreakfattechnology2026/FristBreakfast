"use client";

import { useState } from "react";
import { Mail, Phone } from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { useStore } from "@/lib/store";
import { ENQUIRY_TYPES, type Enquiry, type NotificationKey } from "@/lib/domain/types";
import { ROLE_LABEL } from "@/lib/domain/logic";
import { fmtDateTime } from "@/lib/hooks";
import { Choice, EmptyState, ExportButton, F, Segmented, TextArea, TextInput, Toggle, toast } from "../kit";
import { PageHeader } from "../ui";

export function EnquiriesModule() {
  const enquiries = useStore((s) => s.enquiries);
  const setStatus = useStore((s) => s.setEnquiryStatus);
  const [type, setType] = useState<string>("All");
  const list = enquiries.filter((e) => type === "All" || e.type === type);
  const tone: Record<Enquiry["status"], "info" | "warning" | "success" | "neutral"> = { New: "info", Contacted: "warning", Converted: "success", Closed: "neutral" };

  return (
    <>
      <PageHeader
        title="Enquiries"
        description="Submissions from the public website forms, with consent recorded."
        actions={<ExportButton filename="enquiries.csv" rows={() => enquiries.map((e) => ({ id: e.id, type: e.type, name: e.name, email: e.email, phone: e.phone, organisation: e.org, message: e.message, status: e.status, received: e.createdAt }))} />}
      />
      <Segmented className="mb-4" value={type} onChange={setType} options={["All", ...ENQUIRY_TYPES].map((t) => ({ value: t, label: t, count: t === "All" ? enquiries.filter((e) => e.status === "New").length : undefined }))} />
      {list.length === 0 ? <EmptyState title="No enquiries yet" body="Submit a form on the public website — it lands here." /> : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {list.map((e) => (
            <li key={e.id} className="rounded-2xl bg-white p-5 ring-1 ring-line">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2"><Badge tone="teal">{e.type}</Badge><Badge tone={tone[e.status]}>{e.status}</Badge></div>
                  <p className="mt-2 font-bold text-teal-950">{e.name}{e.org && <span className="font-medium text-ink-soft"> · {e.org}</span>}</p>
                  <p className="text-xs text-ink-soft">{fmtDateTime(e.createdAt)}</p>
                </div>
              </div>
              <p className="mt-3 text-sm text-ink">{e.message || "—"}</p>
              {Object.keys(e.details).length > 0 && <p className="mt-2 text-xs text-ink-soft">{Object.entries(e.details).map(([k, v]) => `${k}: ${v}`).join(" · ")}</p>}
              <div className="mt-3 flex flex-wrap gap-3 text-sm">
                <a href={`mailto:${e.email}`} className="inline-flex items-center gap-1.5 font-semibold text-teal-700"><Mail className="size-4" />{e.email}</a>
                {e.phone && <a href={`tel:${e.phone}`} className="inline-flex items-center gap-1.5 font-semibold text-teal-700"><Phone className="size-4" />{e.phone}</a>}
              </div>
              <div className="mt-4">
                <Choice value={e.status} onChange={(v) => { setStatus(e.id, v as Enquiry["status"]); toast.success(`Marked ${v.toLowerCase()}`); }} options={["New", "Contacted", "Converted", "Closed"].map((x) => ({ value: x, label: `Status: ${x}` }))} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

const NOTIFS: { key: NotificationKey; label: string; group: string }[] = [
  { key: "request_submitted", label: "Notify operations coordinator when a request is submitted", group: "School requests" },
  { key: "request_confirmed", label: "Notify the school when its request is confirmed", group: "School requests" },
  { key: "stock_low", label: "Alert when stock is insufficient for open requests", group: "Packing" },
  { key: "packing_reminder", label: "Remind assigned volunteers of upcoming activities", group: "Packing" },
  { key: "confirmation_missing", label: "Alert when a delivery confirmation is missing", group: "Delivery" },
  { key: "payment_outstanding", label: "Alert about outstanding supplier payments", group: "Finance" },
  { key: "cost_spike", label: "Highlight unusual increases in cost per breakfast", group: "Finance" },
  { key: "monthly_report", label: "Notify management when the monthly report is ready", group: "Reporting" },
];

export function SettingsModule() {
  const settings = useStore((s) => s.settings);
  const update = useStore((s) => s.updateSettings);
  const audit = useStore((s) => s.audit);
  const [method, setMethod] = useState(settings.countingMethod);
  const [tab, setTab] = useState<"notifications" | "reporting" | "audit">("notifications");

  return (
    <>
      <PageHeader title="Settings & audit" description="Configure automation and review every sensitive action." />
      <Segmented className="mb-4" value={tab} onChange={setTab} options={[{ value: "notifications", label: "Notifications" }, { value: "reporting", label: "Reporting rules" }, { value: "audit", label: "Audit log", count: audit.length }]} />

      {tab === "notifications" && (
        <div className="grid gap-4 lg:grid-cols-2">
          {[...new Set(NOTIFS.map((n) => n.group))].map((g) => (
            <section key={g} className="rounded-2xl bg-white p-5 ring-1 ring-line">
              <h3 className="text-[0.95rem] font-bold">{g}</h3>
              <ul className="mt-3 grid gap-3">
                {NOTIFS.filter((n) => n.group === g).map((n) => (
                  <li key={n.key} className="flex items-center justify-between gap-4">
                    <span className="text-sm text-ink">{n.label}</span>
                    <Toggle checked={settings.notifications[n.key]} label={n.label} onChange={(v) => update({ notifications: { ...settings.notifications, [n.key]: v } })} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <p className="rounded-2xl bg-teal-50 p-4 text-sm text-ink-soft lg:col-span-2">Notifications are sent by email in production (Resend / Amazon SES). Keep them few — the team turns off anything noisy here.</p>
        </div>
      )}

      {tab === "reporting" && (
        <div className="grid max-w-2xl gap-4 rounded-2xl bg-white p-5 ring-1 ring-line">
          <F label="Students-reached counting method" hint="Shown on every impact report and the public transparency page.">
            <TextArea rows={4} value={method} onChange={(e) => setMethod(e.target.value)} />
          </F>
          <div className="grid grid-cols-2 gap-3">
            <F label="Cost-spike alert threshold (%)"><TextInput type="number" min={1} value={settings.costSpikeThreshold} onChange={(e) => update({ costSpikeThreshold: Number(e.target.value) })} /></F>
            <F label="Low-stock look-ahead (days)"><TextInput type="number" min={1} value={settings.lowStockDays} onChange={(e) => update({ lowStockDays: Number(e.target.value) })} /></F>
          </div>
          <button className="h-11 cursor-pointer justify-self-start rounded-full bg-teal-900 px-5 text-sm font-semibold text-white" onClick={() => { update({ countingMethod: method }); toast.success("Reporting rules saved"); }}>Save</button>
        </div>
      )}

      {tab === "audit" && (audit.length === 0 ? <EmptyState title="No actions recorded yet" body="Every create, status change, payment and stock adjustment is logged here." /> : (
        <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-line">
          <ul className="divide-y divide-line">
            {audit.map((a) => (
              <li key={a.id} className="grid gap-1 px-4 py-3 text-sm sm:grid-cols-[150px_1fr_auto] sm:items-center sm:gap-4">
                <span className="text-xs text-ink-soft">{fmtDateTime(a.at)}</span>
                <span><strong className="text-teal-950">{a.action}</strong> <span className="text-ink-soft">· {a.entity} {a.entityId}{a.detail && ` · ${a.detail}`}</span></span>
                <span className="text-xs text-ink-soft">{a.actor} ({ROLE_LABEL[a.role]})</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </>
  );
}
