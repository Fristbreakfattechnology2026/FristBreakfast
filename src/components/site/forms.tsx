"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Building2, CheckCircle2, HeartHandshake, Lightbulb, Loader2, Send, Store, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import { submitEnquiry } from "@/app/actions/enquiry";
import type { EnquiryType } from "@/lib/domain/types";

/* ---------- Shared consent + success ---------- */

function Consent() {
  return (
    <label className="flex gap-3 rounded-xl bg-teal-50 p-4 text-sm text-ink-soft">
      <input type="checkbox" required className="mt-0.5 size-5 shrink-0 accent-teal-700" />
      <span>
        I agree that First Breakfast may store these details to respond to my enquiry, as described in the{" "}
        <Link href="/privacy" className="font-semibold text-teal-800 underline underline-offset-2">privacy notice</Link>. I can ask
        for my information to be corrected or deleted at any time.
      </span>
    </label>
  );
}

function Success({ onReset }: { onReset: () => void }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="grid place-items-center gap-4 py-12 text-center">
      <span className="grid size-16 place-items-center rounded-full bg-teal-100 text-teal-600">
        <CheckCircle2 className="size-8" />
      </span>
      <h3 className="t-h3">Thank you, we&apos;ve received it.</h3>
      <p className="max-w-sm text-ink-soft">We<p className="max-w-sm text-ink-soft">A member of the First Breakfast team will get back to you within a few working days.</p>apos;ve sent a confirmation to your email. A member of the First Breakfast team will get back to you within a few working days. If you can<p className="max-w-sm text-ink-soft">A member of the First Breakfast team will get back to you within a few working days.</p>apos;t see it, check your spam folder.</p>
      <Button variant="secondary" onClick={onReset}>Send another</Button>
    </motion.div>
  );
}

/** Collect every labelled field (label text → value) so each form stays declarative. */
function collect(form: HTMLFormElement) {
  const out: Record<string, string> = {};
  form.querySelectorAll("label").forEach((label) => {
    const key = label.querySelector(":scope > span")?.textContent?.replace("*", "").trim();
    if (!key || key.startsWith("I agree")) return;
    const checks = [...label.querySelectorAll<HTMLInputElement>("input[type=checkbox]")];
    if (checks.length) {
      const v = checks.filter((c) => c.checked).map((c) => c.value).join(", ");
      if (v) out[key] = v;
      return;
    }
    const el = label.querySelector<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>("input, textarea, select");
    if (el?.value) out[key] = el.value;
  });
  return out;
}

const pick = (d: Record<string, string>, ...hints: string[]) =>
  Object.entries(d).find(([k]) => hints.some((h) => k.toLowerCase().includes(h)))?.[1] ?? "";

function FormShell({ children, submitLabel = "Submit", type }: { children: React.ReactNode; submitLabel?: string; type: EnquiryType }) {
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  if (done) return <Success onReset={() => setDone(false)} />;
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const d = collect(form);
        const finalType = type === "General" ? ((): EnquiryType => {
          const t = pick(d, "enquiry type");
          return t.startsWith("School") ? "School" : t.startsWith("Volunteer") ? "Volunteer" : t.startsWith("Corporate") ? "Corporate / CSR" : "General";
        })() : type;
        setBusy(true);
        setError("");
        const res = await submitEnquiry({
          type: finalType,
          name: pick(d, "your name", "full name"),
          email: pick(d, "email"),
          phone: pick(d, "phone"),
          org: pick(d, "school name", "organisation", "current role"),
          message: pick(d, "message", "discuss", "skills"),
          details: d,
          consent: true,
          website: (form.elements.namedItem("website") as HTMLInputElement | null)?.value ?? "",
        }).catch(() => ({ ok: false as const, error: "Network problem. Please check your connection and try again." }));
        setBusy(false);
        if (res.ok) setDone(true);
        else setError(res.error);
      }}
      className="grid gap-5"
    >
      {children}
      {/* Spam trap: hidden from people, often filled in by bots. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      <Consent />
      {error && <p role="alert" className="rounded-xl bg-orange-50 px-4 py-3 text-sm font-medium text-orange-800 ring-1 ring-orange-200">{error}</p>}
      <Button type="submit" size="lg" disabled={busy} className="w-full sm:w-auto sm:justify-self-start">
        {busy ? <><Loader2 className="animate-spin" /> Sending…</> : <>{submitLabel} <Send /></>}
      </Button>
    </form>
  );
}

const Row = ({ children }: { children: React.ReactNode }) => <div className="grid gap-5 sm:grid-cols-2">{children}</div>;

const Chips = ({ name, options }: { name: string; options: string[] }) => (
  <div className="flex flex-wrap gap-2">
    {options.map((o) => (
      <label key={o} className="cursor-pointer">
        <input type="checkbox" name={name} value={o} className="peer sr-only" />
        <span className="inline-flex h-10 items-center rounded-full bg-white px-4 text-sm font-medium text-ink-soft ring-1 ring-line transition-colors peer-checked:bg-teal-900 peer-checked:text-white peer-checked:ring-teal-900 peer-focus-visible:ring-2 peer-focus-visible:ring-teal-400">
          {o}
        </span>
      </label>
    ))}
  </div>
);

/* ---------- Audience forms ---------- */

function SchoolForm() {
  return (
    <FormShell type="School" submitLabel="Request a conversation">
      <Row>
        <Field label="School name" required><Input required placeholder="e.g. Government Higher Primary School" /></Field>
        <Field label="Area / locality" required><Input required placeholder="e.g. Gandhinagar, Tiptur" /></Field>
      </Row>
      <Row>
        <Field label="Your name" required><Input required autoComplete="name" /></Field>
        <Field label="Your role"><Select options={["Principal", "Teacher / coordinator", "Management", "Other"]} /></Field>
      </Row>
      <Row>
        <Field label="Official email" required><Input type="email" required autoComplete="email" /></Field>
        <Field label="Phone"><Input type="tel" inputMode="tel" autoComplete="tel" /></Field>
      </Row>
      <Field label="Approximate number of students who may need breakfast" hint="An estimate for the whole school only. Please don't share any individual student details.">
        <Input type="number" min={0} inputMode="numeric" />
      </Field>
      <Field label="What would you like to discuss?"><Textarea placeholder="Timings, preferred days, distribution…" /></Field>
    </FormShell>
  );
}

function VolunteerForm() {
  return (
    <FormShell type="Volunteer" submitLabel="Register interest">
      <Row>
        <Field label="Full name" required><Input required autoComplete="name" /></Field>
        <Field label="City / area" required><Input required placeholder="e.g. Tiptur town" /></Field>
      </Row>
      <Row>
        <Field label="Email" required><Input type="email" required autoComplete="email" /></Field>
        <Field label="Phone"><Input type="tel" inputMode="tel" autoComplete="tel" /></Field>
      </Row>
      <Field label="Availability"><Chips name="availability" options={["Weekday mornings", "Weekday evenings", "Saturdays", "Sundays", "Flexible"]} /></Field>
      <Field label="Preferred activities">
        <Chips name="activities" options={["Food collection", "Packing", "Quality checks", "Delivery", "School coordination", "Administration", "Photography / comms"]} />
      </Field>
      <Field label="Skills or anything else we should know"><Textarea rows={3} /></Field>
    </FormShell>
  );
}

function PartnerForm({ kind }: { kind: "food" | "csr" | "mentor" }) {
  const types = {
    food: ["Fruit supplier", "Juice manufacturer", "Snack / nutrition brand", "Local food distributor", "Other"],
    csr: ["Funding partnership", "Product donation", "Employee volunteering", "Long term partnership"],
    mentor: ["Operations", "Nutrition", "Food safety", "Technology", "Fundraising & governance"],
  }[kind];
  const label = { food: "Partnership type", csr: "How would you like to help?", mentor: "Area of expertise" }[kind];
  return (
    <FormShell type={kind === "food" ? "Food partner" : kind === "csr" ? "Corporate / CSR" : "Mentor"} submitLabel={kind === "mentor" ? "Offer to mentor" : "Start a conversation"}>
      <Row>
        <Field label="Your name" required><Input required autoComplete="name" /></Field>
        <Field label={kind === "mentor" ? "Current role" : "Organisation"} required><Input required autoComplete="organization" /></Field>
      </Row>
      <Row>
        <Field label="Email" required><Input type="email" required autoComplete="email" /></Field>
        <Field label="Phone"><Input type="tel" inputMode="tel" autoComplete="tel" /></Field>
      </Row>
      <Field label={label}><Chips name="type" options={types} /></Field>
      <Field label="Message"><Textarea placeholder="Tell us a little about what you have in mind." /></Field>
    </FormShell>
  );
}

/* ---------- Tabbed container ---------- */

const tabs = [
  { id: "schools", label: "Schools", icon: Building2, title: "For schools", lead: "Request a conversation, register interest or share your school's breakfast requirements.", form: <SchoolForm /> },
  { id: "volunteer", label: "Volunteers", icon: Users, title: "For volunteers", lead: "Tell us when you're free and what you'd like to do. Volunteers visiting schools follow our safeguarding and school approval process.", form: <VolunteerForm /> },
  { id: "partner", label: "Food partners", icon: Store, title: "For food partners", lead: "Fruit suppliers, juice manufacturers, snack and nutrition brands, and local distributors.", form: <PartnerForm kind="food" /> },
  { id: "csr", label: "Corporate / CSR", icon: HeartHandshake, title: "For corporate & CSR partners", lead: "Funding, product donations, employee volunteering and long term partnerships.", form: <PartnerForm kind="csr" /> },
  { id: "mentors", label: "Mentors", icon: Lightbulb, title: "For mentors & advisors", lead: "Help us get operations, nutrition, food safety, technology and governance right.", form: <PartnerForm kind="mentor" /> },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function GetInvolvedTabs() {
  const [active, setActive] = useState<TabId>("schools");

  useEffect(() => {
    const sync = () => {
      const h = window.location.hash.replace("#", "");
      if (tabs.some((t) => t.id === h)) setActive(h as TabId);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const tab = tabs.find((t) => t.id === active)!;

  return (
    <div className="relative">
      {tabs.map((t) => (
        <span key={t.id} id={t.id} className="absolute -top-28" aria-hidden />
      ))}
      <div>
        <div role="tablist" aria-label="Ways to get involved" className="grid grid-cols-2 gap-1 rounded-3xl bg-white p-1.5 ring-1 ring-line sm:inline-flex sm:rounded-full">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              type="button"
              aria-selected={active === t.id}
              aria-controls="involve-panel"
              onClick={() => {
                setActive(t.id);
                history.replaceState(null, "", `#${t.id}`);
              }}
              className={cn(
                "relative flex h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-3 text-sm font-semibold transition-colors last:col-span-2 sm:justify-start sm:px-4",
                active === t.id ? "text-white" : "text-ink-soft hover:text-teal-900",
              )}
            >
              {active === t.id && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-teal-900" transition={{ type: "spring", bounce: 0.15, duration: 0.45 }} />}
              <t.icon className="relative size-4" />
              <span className="relative">{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div id="involve-panel" role="tabpanel" className="mt-6 grid gap-8 rounded-3xl bg-white p-6 shadow-soft ring-1 ring-line sm:p-10 lg:grid-cols-[1fr_1.6fr] lg:gap-14">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}>
            <span className="grid size-14 place-items-center rounded-2xl bg-sun-100 text-sun-600">
              <tab.icon className="size-7" />
            </span>
            <h2 className="t-h3 mt-6 !text-2xl sm:!text-3xl">{tab.title}</h2>
            <p className="mt-3 text-ink-soft">{tab.lead}</p>
          </motion.div>
        </AnimatePresence>
        <div key={tab.id}>{tab.form}</div>
      </div>
    </div>
  );
}

/* ---------- Contact form ---------- */

export function ContactForm() {
  return (
    <FormShell type="General" submitLabel="Send message">
      <Field label="Enquiry type">
        <Select options={["General enquiry", "School partnership", "Volunteer enquiry", "Corporate partnership"]} />
      </Field>
      <Row>
        <Field label="Your name" required><Input required autoComplete="name" /></Field>
        <Field label="Email" required><Input type="email" required autoComplete="email" /></Field>
      </Row>
      <Field label="Message" required><Textarea required rows={5} /></Field>
    </FormShell>
  );
}
