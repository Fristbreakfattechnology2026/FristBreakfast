/* Pure business logic — no React, no storage. Unit-testable and reusable server-side. */
import type {
  BreakfastPackage,
  BreakfastRequest,
  Delivery,
  DeliveryStatus,
  Expense,
  InventoryTx,
  PackingBatch,
  Product,
  RequestStatus,
  Role,
  Activity,
  Contribution,
  Feedback,
  School,
} from "./types";

/* ---------------- Permissions (PDF §4) ---------------- */

export type Module =
  | "dashboard"
  | "schools"
  | "requests"
  | "packing"
  | "deliveries"
  | "products"
  | "suppliers"
  | "volunteers"
  | "finance"
  | "reports"
  | "enquiries"
  | "settings";

export const ROLE_LABEL: Record<Role, string> = {
  super_admin: "Super Admin",
  management: "Founder / Management",
  ops: "Operations Coordinator",
  volunteer_coord: "Volunteer Coordinator",
  finance: "Finance User",
};

const ACCESS: Record<Role, Module[]> = {
  super_admin: ["dashboard", "schools", "requests", "packing", "deliveries", "products", "suppliers", "volunteers", "finance", "reports", "enquiries", "settings"],
  management: ["dashboard", "schools", "requests", "packing", "deliveries", "products", "suppliers", "volunteers", "finance", "reports", "enquiries"],
  ops: ["dashboard", "schools", "requests", "packing", "deliveries", "products", "enquiries"],
  volunteer_coord: ["dashboard", "volunteers", "packing", "enquiries"],
  finance: ["dashboard", "suppliers", "finance", "reports", "products"],
};

export const can = (role: Role, m: Module) => ACCESS[role].includes(m);

/* ---------------- Request workflow ---------------- */

const REQUEST_FLOW: Record<RequestStatus, RequestStatus[]> = {
  Submitted: ["Under review", "Cancelled"],
  "Under review": ["Approved", "Cancelled"],
  Approved: ["Scheduled", "Cancelled"],
  Scheduled: ["Packed", "Cancelled"],
  Packed: ["Dispatched", "Cancelled"],
  Dispatched: ["Delivered"],
  Delivered: [],
  Cancelled: [],
};

export const nextRequestStatuses = (s: RequestStatus) => REQUEST_FLOW[s];
export const canTransitionRequest = (from: RequestStatus, to: RequestStatus) => REQUEST_FLOW[from].includes(to);

/** Duplicate = same school + same date, not cancelled. */
export function findDuplicateRequest(requests: BreakfastRequest[], schoolId: string, date: string, ignoreId?: string) {
  return requests.find((r) => r.id !== ignoreId && r.schoolId === schoolId && r.date === date && r.status !== "Cancelled");
}

/* ---------------- Inventory ---------------- */

export function stockLevels(txs: InventoryTx[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const t of txs) out[t.productId] = (out[t.productId] ?? 0) + t.qty;
  return out;
}

/** Quantities needed for N breakfast packages — driven by package definition, never hard-coded. */
export function packageRequirements(pkg: BreakfastPackage | undefined, qty: number) {
  if (!pkg) return [];
  return pkg.items.map((i) => ({ productId: i.productId, required: i.qty * qty }));
}

export function checkStock(pkg: BreakfastPackage | undefined, qty: number, stock: Record<string, number>) {
  return packageRequirements(pkg, qty).map((r) => {
    const available = stock[r.productId] ?? 0;
    return { ...r, available, shortage: Math.max(0, r.required - available) };
  });
}

/** Demand for all open requests (approved / scheduled) vs stock. */
export function upcomingShortages(
  requests: BreakfastRequest[],
  packages: BreakfastPackage[],
  stock: Record<string, number>,
) {
  const demand: Record<string, number> = {};
  for (const r of requests) {
    if (!["Approved", "Scheduled", "Under review", "Submitted"].includes(r.status)) continue;
    const pkg = packages.find((p) => p.id === r.packageId);
    for (const req of packageRequirements(pkg, r.qty)) demand[req.productId] = (demand[req.productId] ?? 0) + req.required;
  }
  return Object.entries(demand).map(([productId, need]) => ({
    productId,
    need,
    have: stock[productId] ?? 0,
    shortage: Math.max(0, need - (stock[productId] ?? 0)),
  }));
}

/** Inventory movements produced when a packing batch completes. */
export function packingConsumption(batch: PackingBatch, pkg: BreakfastPackage | undefined) {
  const used = packageRequirements(pkg, batch.packed).map((r) => ({ productId: r.productId, qty: -r.required, type: "used" as const }));
  const wasted = batch.wastage.filter((w) => w.qty > 0).map((w) => ({ productId: w.productId, qty: -w.qty, type: "wastage" as const }));
  return [...used, ...wasted];
}

/* ---------------- Delivery ---------------- */

export function deliveryOutcome(planned: number, delivered: number, failed: boolean): DeliveryStatus {
  if (failed || delivered === 0) return "Failed / rescheduled";
  return delivered >= planned ? "Delivered" : "Partially delivered";
}

/** A delivery counts only when the school has confirmed it (PDF §10: never count planned as delivered). */
export const isConfirmed = (d: Delivery) => d.confirmedAt !== null && (d.status === "Delivered" || d.status === "Partially delivered");

/* ---------------- Metrics & reports ---------------- */

export type Period = { from: string; to: string };
const inPeriod = (date: string, p?: Period) => !p || (date >= p.from && date <= p.to);

export function computeMetrics(input: {
  schools: School[];
  requests: BreakfastRequest[];
  batches: PackingBatch[];
  deliveries: Delivery[];
  expenses: Expense[];
  contributions: Contribution[];
  txs: InventoryTx[];
  activities: Activity[];
  feedback: Feedback[];
  period?: Period;
}) {
  const { period } = input;
  const deliveries = input.deliveries.filter((d) => inPeriod(d.date, period));
  const confirmed = deliveries.filter(isConfirmed);
  const delivered = confirmed.reduce((s, d) => s + (d.delivered ?? 0), 0);
  const dispatched = deliveries.reduce((s, d) => s + (d.dispatched ?? 0), 0);
  const prepared = input.batches.filter((b) => b.status === "Completed" && inPeriod(b.date, period)).reduce((s, b) => s + b.packed, 0);
  const planned = input.requests.filter((r) => r.status !== "Cancelled" && inPeriod(r.date, period)).reduce((s, r) => s + r.qty, 0);

  const expenses = input.expenses.filter((e) => inPeriod(e.date, period));
  const totalExpenditure = expenses.reduce((s, e) => s + e.amount, 0);
  const costPerBreakfast = delivered > 0 ? totalExpenditure / delivered : null;

  const schoolsServed = new Set(confirmed.map((d) => d.schoolId));
  const costPerSchool = schoolsServed.size > 0 ? totalExpenditure / schoolsServed.size : null;

  const donatedValue = input.txs
    .filter((t) => t.type === "donated" && inPeriod(t.at.slice(0, 10), period))
    .reduce((s, t) => s + t.qty * t.unitValue, 0);
  const inKind = input.contributions.filter((c) => c.type === "In-kind" && inPeriod(c.date, period)).reduce((s, c) => s + c.amount, 0);
  const cash = input.contributions.filter((c) => c.type === "Cash" && inPeriod(c.date, period)).reduce((s, c) => s + c.amount, 0);

  const volunteerHours = input.activities
    .filter((a) => inPeriod(a.date, period))
    .flatMap((a) => a.assignments)
    .filter((x) => x.attended)
    .reduce((s, x) => s + x.hours, 0);

  const closed = deliveries.filter((d) => ["Delivered", "Partially delivered", "Failed / rescheduled"].includes(d.status));
  const completionRate = closed.length ? closed.filter((d) => d.status === "Delivered").length / closed.length : null;

  const wastage = input.txs.filter((t) => t.type === "wastage" && inPeriod(t.at.slice(0, 10), period)).reduce((s, t) => s - t.qty, 0);

  const fb = input.feedback.filter((f) => inPeriod(f.date, period));
  const avgRating = fb.length ? fb.reduce((s, f) => s + f.rating, 0) / fb.length : null;

  // Aggregate reach: per school, the max confirmed quantity delivered in a single day (agreed counting method).
  const reachBySchool: Record<string, number> = {};
  for (const d of confirmed) reachBySchool[d.schoolId] = Math.max(reachBySchool[d.schoolId] ?? 0, d.delivered ?? 0);
  const studentsReached = Object.values(reachBySchool).reduce((s, n) => s + n, 0);

  const perSchool = Object.entries(
    confirmed.reduce<Record<string, number>>((acc, d) => ((acc[d.schoolId] = (acc[d.schoolId] ?? 0) + (d.delivered ?? 0)), acc), {}),
  ).map(([schoolId, n]) => ({ schoolId, delivered: n }));

  return {
    planned,
    prepared,
    dispatched,
    delivered,
    schoolsServed: schoolsServed.size,
    studentsReached,
    perSchool,
    totalExpenditure,
    costPerBreakfast,
    costPerSchool,
    donatedValue: donatedValue + inKind,
    cash,
    volunteerHours,
    completionRate,
    wastage,
    avgRating,
    feedbackCount: fb.length,
    activeSchools: input.schools.filter((s) => s.status === "Active").length,
    pendingConfirmations: input.deliveries.filter((d) => (d.status === "Dispatched" || d.status === "Delivered") && !d.confirmedAt).length,
  };
}

/** Cost per breakfast per month — used to highlight unusual increases. */
export function monthlyCostTrend(expenses: Expense[], deliveries: Delivery[]) {
  const months = new Set([...expenses.map((e) => e.date.slice(0, 7)), ...deliveries.map((d) => d.date.slice(0, 7))]);
  return [...months].sort().map((m) => {
    const spend = expenses.filter((e) => e.date.startsWith(m)).reduce((s, e) => s + e.amount, 0);
    const del = deliveries.filter((d) => d.date.startsWith(m) && isConfirmed(d)).reduce((s, d) => s + (d.delivered ?? 0), 0);
    return { month: m, spend, delivered: del, cpb: del ? spend / del : null };
  });
}

export function periodFor(kind: "week" | "month" | "quarter", today = new Date()): Period {
  const d = new Date(today);
  const iso = (x: Date) => x.toISOString().slice(0, 10);
  if (kind === "week") {
    const day = (d.getDay() + 6) % 7;
    const start = new Date(d);
    start.setDate(d.getDate() - day);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return { from: iso(start), to: iso(end) };
  }
  if (kind === "month") {
    return { from: iso(new Date(d.getFullYear(), d.getMonth(), 1)), to: iso(new Date(d.getFullYear(), d.getMonth() + 1, 0)) };
  }
  const q = Math.floor(d.getMonth() / 3);
  return { from: iso(new Date(d.getFullYear(), q * 3, 1)), to: iso(new Date(d.getFullYear(), q * 3 + 3, 0)) };
}

/* ---------------- Products ---------------- */

export function expiringSoon(products: Product[], days = 7, today = new Date()) {
  const limit = new Date(today);
  limit.setDate(limit.getDate() + days);
  return products.filter((p) => p.expiry && new Date(p.expiry) <= limit);
}

/* ---------------- CSV ---------------- */

export function toCSV(rows: Record<string, unknown>[]) {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [headers.join(","), ...rows.map((r) => headers.map((h) => esc(r[h])).join(","))].join("\n");
}
