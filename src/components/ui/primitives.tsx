import { cn } from "@/lib/utils";

export function Badge({
  className,
  tone = "teal",
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & {
  tone?: "teal" | "sun" | "neutral" | "success" | "warning" | "danger" | "info";
}) {
  const tones = {
    teal: "bg-teal-100 text-teal-800",
    sun: "bg-sun-100 text-sun-600",
    neutral: "bg-slate-100 text-slate-700",
    success: "bg-green-50 text-green-800 ring-green-200",
    warning: "bg-amber-50 text-amber-800 ring-amber-200",
    danger: "bg-orange-50 text-orange-800 ring-orange-200",
    info: "bg-sky-50 text-sky-800 ring-sky-200",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ring-transparent",
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-2xl bg-surface ring-1 ring-line shadow-soft", className)}
      {...props}
    />
  );
}

export function Eyebrow({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <p className={cn("t-eyebrow inline-flex items-center gap-2", className)}>
      <span aria-hidden className="h-px w-6 bg-teal-400" />
      {children}
    </p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <Eyebrow className={cn(align === "center" && "justify-center")}>{eyebrow}</Eyebrow>}
      <h2 className="t-h2 mt-4">{title}</h2>
      {lead && <p className="t-lead mt-4">{lead}</p>}
    </div>
  );
}

/* ---------- Form fields ---------- */

export function Field({
  label,
  hint,
  required,
  children,
  className,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("grid gap-1.5", className)}>
      <span className="text-sm font-semibold text-teal-950">
        {label}
        {required && <span className="text-sun-600"> *</span>}
      </span>
      {children}
      {hint && <span className="text-xs text-ink-soft">{hint}</span>}
    </label>
  );
}

const inputBase =
  "w-full rounded-xl bg-white px-4 text-base text-ink ring-1 ring-inset ring-line placeholder:text-slate-400 transition-shadow focus:outline-none focus:ring-2 focus:ring-teal-400";

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputBase, "h-12", props.className)} />;
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={4} {...props} className={cn(inputBase, "py-3", props.className)} />;
}

export function Select({ options, ...props }: React.SelectHTMLAttributes<HTMLSelectElement> & { options: string[] }) {
  return (
    <select {...props} className={cn(inputBase, "h-12 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 fill=%22none%22 stroke=%22%230A4D5C%22 stroke-width=%222%22 viewBox=%220 0 24 24%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[right_1rem_center] bg-no-repeat pr-10", props.className)}>
      {options.map((o) => (
        <option key={o}>{o}</option>
      ))}
    </select>
  );
}
