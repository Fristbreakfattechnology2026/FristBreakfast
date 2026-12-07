"use client";

import { useEffect, useId } from "react";
import { AnimatePresence, motion } from "motion/react";
import { create } from "zustand";
import { AlertCircle, CheckCircle2, Download, Inbox, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toCSV } from "@/lib/domain/logic";
import type { Result } from "@/lib/store";
import { cn } from "@/lib/utils";

/* ---------------- Toasts ---------------- */

type Toast = { id: number; kind: "success" | "error"; text: string };
const useToasts = create<{ list: Toast[]; push: (t: Omit<Toast, "id">) => void; drop: (id: number) => void }>((set) => ({
  list: [],
  push: (t) => {
    const id = Date.now() + Math.random();
    set((s) => ({ list: [...s.list, { ...t, id }] }));
    setTimeout(() => set((s) => ({ list: s.list.filter((x) => x.id !== id) })), 4200);
  },
  drop: (id) => set((s) => ({ list: s.list.filter((x) => x.id !== id) })),
}));

export const toast = {
  success: (text: string) => useToasts.getState().push({ kind: "success", text }),
  error: (text: string) => useToasts.getState().push({ kind: "error", text }),
};

/** Show a toast for an action result; returns true on success. */
export function report(r: Result, success: string) {
  if (r.ok) toast.success(success);
  else toast.error(r.error);
  return r.ok;
}

export function Toaster() {
  const { list, drop } = useToasts();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-[70] flex flex-col items-center gap-2 px-4 lg:bottom-6 lg:items-end lg:pr-6">
      <AnimatePresence>
        {list.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            className={cn(
              "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl px-4 py-3 text-sm shadow-lift ring-1",
              t.kind === "success" ? "bg-teal-950 text-white ring-teal-900" : "bg-white text-orange-800 ring-orange-200",
            )}
          >
            {t.kind === "success" ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-teal-300" /> : <AlertCircle className="mt-0.5 size-4 shrink-0" />}
            <p className="flex-1">{t.text}</p>
            <button onClick={() => drop(t.id)} aria-label="Dismiss" className="cursor-pointer opacity-60 hover:opacity-100">
              <X className="size-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- Modal (bottom sheet on phones, dialog on larger screens) ---------------- */

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  wide?: boolean;
}) {
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
          <motion.div className="absolute inset-0 bg-teal-950/45 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ type: "spring", bounce: 0, duration: 0.35 }}
            className={cn(
              "relative flex max-h-[92dvh] w-full flex-col rounded-t-3xl bg-white shadow-lift sm:rounded-3xl",
              wide ? "sm:max-w-3xl" : "sm:max-w-lg",
            )}
          >
            <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />
            <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
              <div>
                <h2 id={titleId} className="text-lg font-bold text-teal-950">{title}</h2>
                {description && <p className="mt-0.5 text-sm text-ink-soft">{description}</p>}
              </div>
              <button onClick={onClose} aria-label="Close" className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-full ring-1 ring-line hover:bg-teal-50">
                <X className="size-4" />
              </button>
            </div>
            <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
            {footer && <div className="flex flex-col-reverse gap-2 border-t border-line px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:flex-row sm:justify-end sm:px-6">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

/* ---------------- Misc building blocks ---------------- */

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: React.ReactNode }) {
  return (
    <div className="grid place-items-center rounded-2xl border-2 border-dashed border-teal-100 bg-white px-6 py-12 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-teal-50 text-teal-500">
        <Inbox className="size-6" />
      </span>
      <p className="mt-4 font-bold text-teal-950">{title}</p>
      {body && <p className="mt-1 max-w-sm text-sm text-ink-soft">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Stat({ label, value, hint, tone = "default", icon: Icon }: { label: string; value: React.ReactNode; hint?: React.ReactNode; tone?: "default" | "brand" | "warn"; icon?: React.ElementType }) {
  return (
    <div
      className={cn(
        "rounded-2xl p-4 ring-1 sm:p-5",
        tone === "brand" && "bg-teal-900 text-white ring-teal-900",
        tone === "warn" && "bg-sun-50 ring-sun-200",
        tone === "default" && "bg-white ring-line",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <p className={cn("text-xs font-medium", tone === "brand" ? "text-teal-200" : "text-ink-soft")}>{label}</p>
        {Icon && <Icon className={cn("size-4", tone === "brand" ? "text-teal-300" : "text-teal-500")} />}
      </div>
      <p className={cn("mt-2 text-[1.625rem] font-extrabold leading-none tracking-tight tabular-nums", tone === "brand" ? "text-white" : "text-teal-950")}>{value}</p>
      {hint && <p className={cn("mt-2 text-xs", tone === "brand" ? "text-teal-300" : "text-ink-soft")}>{hint}</p>}
    </div>
  );
}

export function Segmented<T extends string>({ value, onChange, options, className }: { value: T; onChange: (v: T) => void; options: { value: T; label: string; count?: number }[]; className?: string }) {
  return (
    <div className={cn("-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0", className)} role="tablist">
      {options.map((o) => (
        <button
          key={o.value}
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 text-sm font-semibold ring-1 transition-colors",
            value === o.value ? "bg-teal-900 text-white ring-teal-900" : "bg-white text-ink-soft ring-line hover:text-teal-900",
          )}
        >
          {o.label}
          {o.count !== undefined && <span className={cn("rounded-full px-1.5 text-[0.7rem]", value === o.value ? "bg-white/20" : "bg-teal-50 text-teal-700")}>{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function downloadCSV(filename: string, rows: Record<string, unknown>[]) {
  const blob = new Blob(["﻿" + toCSV(rows)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: filename });
  a.click();
  URL.revokeObjectURL(url);
}

export function ExportButton({ filename, rows, label = "Export CSV" }: { filename: string; rows: () => Record<string, unknown>[]; label?: string }) {
  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={() => {
        const r = rows();
        if (!r.length) return toast.error("Nothing to export yet.");
        downloadCSV(filename, r);
        toast.success(`Exported ${r.length} rows.`);
      }}
    >
      <Download /> <span className="hidden sm:inline">{label}</span>
    </Button>
  );
}

export function KV({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-[#F3F8F7] px-3 py-2.5">
      <dt className="text-xs text-ink-soft">{label}</dt>
      <dd className="mt-0.5 text-sm font-semibold text-teal-950">{children}</dd>
    </div>
  );
}

export function Progress({ value, max, tone = "teal" }: { value: number; max: number; tone?: "teal" | "warn" | "dark" }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  return (
    <div className="h-2 overflow-hidden rounded-full bg-teal-50" role="progressbar" aria-valuenow={value} aria-valuemax={max}>
      <div className={cn("h-full rounded-full transition-[width] duration-500", tone === "warn" ? "bg-orange-400" : tone === "dark" ? "bg-teal-700" : "bg-teal-400")} style={{ width: `${pct}%` }} />
    </div>
  );
}

/* ---------------- Form helpers ---------------- */

const inputCls =
  "w-full rounded-xl bg-white px-3.5 text-[0.9375rem] text-ink ring-1 ring-inset ring-line placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-400";

export function Choice({ value, onChange, options, placeholder, className, id }: { value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; placeholder?: string; className?: string; id?: string }) {
  return (
    <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={cn(inputCls, "h-11 cursor-pointer appearance-none pr-9 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 fill=%22none%22 stroke=%22%230A4D5C%22 stroke-width=%222%22 viewBox=%220 0 24 24%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[right_0.75rem_center] bg-no-repeat", className)}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputCls, "h-11", props.className)} />;
}

export function TextArea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={3} {...props} className={cn(inputCls, "py-2.5", props.className)} />;
}

export function F({ label, children, hint, className }: { label: string; children: React.ReactNode; hint?: React.ReactNode; className?: string }) {
  return (
    <label className={cn("grid gap-1.5", className)}>
      <span className="text-[0.8125rem] font-semibold text-teal-950">{label}</span>
      {children}
      {hint && <span className="text-xs text-ink-soft">{hint}</span>}
    </label>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={cn("relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors", checked ? "bg-teal-600" : "bg-slate-300")}>
      <span className={cn("absolute top-1 size-5 rounded-full bg-white shadow transition-transform", checked ? "translate-x-6" : "translate-x-1")} />
    </button>
  );
}

export function ChipToggle({ options, value, onChange }: { options: readonly string[]; value: string[]; onChange: (v: string[]) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button key={o} type="button" aria-pressed={on} onClick={() => onChange(on ? value.filter((x) => x !== o) : [...value, o])} className={cn("h-9 cursor-pointer rounded-full px-3.5 text-sm font-medium ring-1 transition-colors", on ? "bg-teal-900 text-white ring-teal-900" : "bg-white text-ink-soft ring-line")}>
            {o}
          </button>
        );
      })}
    </div>
  );
}

export function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="relative">
      <svg aria-hidden viewBox="0 0 24 24" className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={cn(inputCls, "h-11 pl-10")} />
    </div>
  );
}
