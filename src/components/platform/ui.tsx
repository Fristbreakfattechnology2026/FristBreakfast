import { Badge } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";

type Tone = React.ComponentProps<typeof Badge>["tone"];

const statusTone: Record<string, Tone> = {
  // schools
  Lead: "neutral",
  Contacted: "info",
  "Meeting scheduled": "info",
  "Assessment in progress": "warning",
  "Approved for pilot": "teal",
  Active: "success",
  "Temporarily paused": "warning",
  Closed: "neutral",
  // requests
  Submitted: "neutral",
  "Under review": "warning",
  Approved: "teal",
  Scheduled: "info",
  Packed: "teal",
  Dispatched: "info",
  Delivered: "success",
  Cancelled: "danger",
  // deliveries
  Planned: "neutral",
  "Ready for dispatch": "teal",
  "Partially delivered": "warning",
  "Failed / rescheduled": "danger",
};

export function StatusBadge({ status }: { status: string }) {
  const tone = statusTone[status] ?? "neutral";
  return (
    <Badge tone={tone} className="whitespace-nowrap">
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {status}
    </Badge>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="font-display text-2xl font-bold text-teal-950 sm:text-3xl">{title}</h2>
        {description && <p className="mt-1 text-sm text-ink-soft">{description}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}

export function Panel({ title, action, children, className }: { title?: string; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl bg-white ring-1 ring-line", className)}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <h3 className="font-sans text-[0.9375rem] font-semibold text-teal-950">{title}</h3>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function FilterChips({ options, active }: { options: string[]; active: string }) {
  return (
    <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0">
      {options.map((o) => (
        <span
          key={o}
          className={cn(
            "inline-flex h-9 shrink-0 items-center rounded-full px-4 text-sm font-medium ring-1",
            o === active ? "bg-teal-900 text-white ring-teal-900" : "bg-white text-ink-soft ring-line",
          )}
        >
          {o}
        </span>
      ))}
    </div>
  );
}
