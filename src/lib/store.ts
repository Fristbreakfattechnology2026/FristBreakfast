"use client";

/* Demo data store (browser-persisted). Every mutation goes through an action that applies the
 * domain rules and writes an audit entry — the same contract the Supabase API layer will expose. */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { buildSeed, day } from "./domain/seed";
import {
  canTransitionRequest,
  deliveryOutcome,
  findDuplicateRequest,
  packingConsumption,
  ROLE_LABEL,
} from "./domain/logic";
import type {
  Activity,
  AuditEntry,
  BreakfastPackage,
  BreakfastRequest,
  ChecklistKey,
  Contribution,
  Delivery,
  Enquiry,
  Expense,
  Feedback,
  InventoryTx,
  PackingBatch,
  Product,
  PurchaseOrder,
  RequestStatus,
  Role,
  School,
  Settings,
  Supplier,
  Volunteer,
} from "./domain/types";

type Seed = ReturnType<typeof buildSeed>;
export type Result = { ok: true; id?: string } | { ok: false; error: string };

const uid = (prefix: string) => `${prefix}-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`;
const now = () => new Date().toISOString().slice(0, 19);

type State = Seed & {
  role: Role;
  userName: string;
  audit: AuditEntry[];

  setRole: (r: Role) => void;
  resetDemo: () => void;

  // schools
  saveSchool: (s: Omit<School, "id" | "notes"> & { id?: string }) => Result;
  addSchoolNote: (schoolId: string, text: string) => void;

  // requests
  createRequest: (r: Pick<BreakfastRequest, "schoolId" | "date" | "qty" | "packageId" | "special" | "comments">, opts?: { allowDuplicate?: boolean }) => Result;
  setRequestStatus: (id: string, to: RequestStatus, note?: string) => Result;

  // packing
  createBatch: (requestId: string, date: string, volunteerIds: string[]) => Result;
  startBatch: (id: string) => void;
  toggleChecklist: (id: string, key: ChecklistKey) => void;
  completeBatch: (id: string, packed: number, wastage: { productId: string; qty: number }[]) => Result;

  // deliveries
  updateDelivery: (id: string, patch: Partial<Pick<Delivery, "date" | "volunteerId" | "vehicle">>) => void;
  dispatchDelivery: (id: string, qty: number, time: string) => Result;
  confirmDelivery: (id: string, input: { delivered: number; confirmedBy: string; issue: string; comments: string; failed: boolean }) => Result;

  // products / inventory
  saveProduct: (p: Omit<Product, "id"> & { id?: string }) => Result;
  savePackage: (p: BreakfastPackage) => void;
  adjustStock: (productId: string, qty: number, reason: string) => void;

  // suppliers / procurement
  saveSupplier: (s: Omit<Supplier, "id"> & { id?: string }) => Result;
  createPO: (po: Pick<PurchaseOrder, "supplierId" | "kind" | "items">) => Result;
  advancePO: (id: string, invoiceNo?: string) => Result;

  // volunteers
  saveVolunteer: (v: Omit<Volunteer, "id"> & { id?: string }) => Result;
  saveActivity: (a: Omit<Activity, "id" | "notified"> & { id?: string }) => Result;
  recordAttendance: (activityId: string, volunteerId: string, attended: boolean, hours: number) => void;
  notifyActivity: (activityId: string) => void;

  // finance
  addExpense: (e: Omit<Expense, "id">) => Result;
  addContribution: (c: Omit<Contribution, "id">) => Result;

  // feedback / enquiries / settings
  addFeedback: (f: Omit<Feedback, "id">) => void;
  submitEnquiry: (e: Omit<Enquiry, "id" | "createdAt" | "status">) => void;
  setEnquiryStatus: (id: string, status: Enquiry["status"]) => void;
  updateSettings: (s: Partial<Settings>) => void;
};

const fresh = () => ({ ...buildSeed(), audit: [] as AuditEntry[] });

export const useStore = create<State>()(
  persist(
    (set, get) => {
      const log = (action: string, entity: string, entityId: string, detail = "") =>
        set((s) => ({
          audit: [
            { id: uid("AUD"), at: now(), actor: s.userName, role: s.role, action, entity, entityId, detail },
            ...s.audit,
          ].slice(0, 500),
        }));

      const pushTx = (tx: Omit<InventoryTx, "id" | "at">) =>
        set((s) => ({ txs: [...s.txs, { ...tx, id: uid("TX"), at: now() }] }));

      const moveRequest = (id: string, to: RequestStatus, note?: string) =>
        set((s) => ({
          requests: s.requests.map((r) =>
            r.id === id ? { ...r, status: to, history: [...r.history, { status: to, at: now(), by: ROLE_LABEL[s.role], note }] } : r,
          ),
        }));

      return {
        ...fresh(),
        role: "super_admin",
        userName: "Demo Admin",

        setRole: (role) => {
          set({ role, userName: `Demo ${ROLE_LABEL[role].split(" ")[0]}` });
        },
        resetDemo: () => set({ ...fresh() }),

        /* ---------- Schools ---------- */
        saveSchool: (input) => {
          if (!input.name.trim()) return { ok: false, error: "School name is required." };
          if (input.id) {
            set((s) => ({ schools: s.schools.map((x) => (x.id === input.id ? { ...x, ...input, id: x.id } : x)) }));
            log("Updated school", "school", input.id, input.status);
            return { ok: true, id: input.id };
          }
          const id = uid("SCH");
          set((s) => ({ schools: [{ ...input, id, notes: [] }, ...s.schools] }));
          log("Added school", "school", id, input.name);
          return { ok: true, id };
        },
        addSchoolNote: (schoolId, text) => {
          set((s) => ({
            schools: s.schools.map((x) =>
              x.id === schoolId ? { ...x, notes: [{ id: uid("N"), at: now(), author: s.userName, text }, ...x.notes] } : x,
            ),
          }));
          log("Added meeting note", "school", schoolId);
        },

        /* ---------- Requests ---------- */
        createRequest: (input, opts) => {
          if (input.qty <= 0) return { ok: false, error: "Number of breakfasts must be greater than zero." };
          if (!input.schoolId) return { ok: false, error: "Choose a school." };
          const dup = findDuplicateRequest(get().requests, input.schoolId, input.date);
          if (dup && !opts?.allowDuplicate)
            return { ok: false, error: `Possible duplicate: ${dup.id} already requests ${dup.qty} breakfasts for this school on this date.` };
          const id = uid("REQ");
          const by = ROLE_LABEL[get().role];
          set((s) => ({
            requests: [{ ...input, id, status: "Submitted", createdAt: now(), history: [{ status: "Submitted", at: now(), by }] }, ...s.requests],
          }));
          log("Created request", "request", id, `${input.qty} breakfasts`);
          return { ok: true, id };
        },
        setRequestStatus: (id, to, note) => {
          const r = get().requests.find((x) => x.id === id);
          if (!r) return { ok: false, error: "Request not found." };
          if (!canTransitionRequest(r.status, to)) return { ok: false, error: `Cannot move from ${r.status} to ${to}.` };
          moveRequest(id, to, note);
          if (to === "Cancelled") {
            set((s) => ({
              batches: s.batches.filter((b) => !(b.requestId === id && b.status !== "Completed")),
              deliveries: s.deliveries.filter((d) => !(d.requestId === id && d.status === "Planned")),
            }));
          }
          log(`Request → ${to}`, "request", id, note ?? "");
          return { ok: true };
        },

        /* ---------- Packing ---------- */
        createBatch: (requestId, date, volunteerIds) => {
          const r = get().requests.find((x) => x.id === requestId);
          if (!r) return { ok: false, error: "Request not found." };
          if (r.status !== "Approved") return { ok: false, error: "Only approved requests can be scheduled for packing." };
          const id = uid("PB");
          const batch: PackingBatch = {
            id, requestId, schoolId: r.schoolId, packageId: r.packageId, qty: r.qty, date, volunteerIds,
            status: "Planned", startedAt: null, completedAt: null, packed: 0, wastage: [], checklist: {},
          };
          const school = get().schools.find((s) => s.id === r.schoolId);
          const activity: Activity = {
            id: uid("ACT"), type: "Packing", title: `Packing — ${school?.name ?? ""}`, date, start: "17:00", end: "18:30",
            location: "Community hall", batchId: id, assignments: volunteerIds.map((v) => ({ volunteerId: v, attended: null, hours: 0 })), notified: false,
          };
          set((s) => ({ batches: [batch, ...s.batches], activities: [activity, ...s.activities] }));
          moveRequest(requestId, "Scheduled", `Packing batch ${id}`);
          log("Created packing batch", "packing_batch", id, `${r.qty} packages`);
          return { ok: true, id };
        },
        startBatch: (id) => {
          set((s) => ({ batches: s.batches.map((b) => (b.id === id ? { ...b, status: "In progress", startedAt: now() } : b)) }));
          log("Started packing", "packing_batch", id);
        },
        toggleChecklist: (id, key) =>
          set((s) => ({ batches: s.batches.map((b) => (b.id === id ? { ...b, checklist: { ...b.checklist, [key]: !b.checklist[key] } } : b)) })),
        completeBatch: (id, packed, wastage) => {
          const s = get();
          const b = s.batches.find((x) => x.id === id);
          if (!b) return { ok: false, error: "Batch not found." };
          if (Object.values(b.checklist).filter(Boolean).length < 6) return { ok: false, error: "Complete all 6 quality checks first." };
          if (packed <= 0 || packed > b.qty) return { ok: false, error: `Packed quantity must be between 1 and ${b.qty}.` };
          const done = { ...b, packed, wastage, status: "Completed" as const, completedAt: now(), startedAt: b.startedAt ?? now() };
          const pkg = s.packages.find((p) => p.id === b.packageId);
          for (const m of packingConsumption(done, pkg)) pushTx({ productId: m.productId, qty: m.qty, type: m.type, unitValue: s.products.find((p) => p.id === m.productId)?.unitCost ?? 0, ref: id });
          const req = s.requests.find((r) => r.id === b.requestId)!;
          const delivery: Delivery = {
            id: uid("DEL"), requestId: b.requestId, batchId: id, schoolId: b.schoolId, date: req.date, planned: packed,
            dispatched: null, delivered: null, volunteerId: null, vehicle: "", dispatchTime: null, status: "Ready for dispatch",
            confirmedBy: "", confirmedAt: null, issue: "", comments: "", history: [{ status: "Ready for dispatch", at: now(), by: ROLE_LABEL[s.role] }],
          };
          set((st) => ({ batches: st.batches.map((x) => (x.id === id ? done : x)), deliveries: [delivery, ...st.deliveries] }));
          moveRequest(b.requestId, "Packed", `${packed} packed`);
          log("Completed packing", "packing_batch", id, `${packed} packed, ${wastage.reduce((a, w) => a + w.qty, 0)} wasted`);
          return { ok: true, id: delivery.id };
        },

        /* ---------- Deliveries ---------- */
        updateDelivery: (id, patch) => {
          set((s) => ({ deliveries: s.deliveries.map((d) => (d.id === id ? { ...d, ...patch } : d)) }));
          log("Updated delivery", "delivery", id);
        },
        dispatchDelivery: (id, qty, time) => {
          const d = get().deliveries.find((x) => x.id === id);
          if (!d) return { ok: false, error: "Delivery not found." };
          if (!d.volunteerId) return { ok: false, error: "Assign a driver / volunteer before dispatch." };
          if (qty <= 0 || qty > d.planned) return { ok: false, error: `Dispatched quantity must be between 1 and ${d.planned}.` };
          set((s) => ({
            deliveries: s.deliveries.map((x) =>
              x.id === id ? { ...x, dispatched: qty, dispatchTime: time, status: "Dispatched", history: [...x.history, { status: "Dispatched", at: now(), by: ROLE_LABEL[s.role] }] } : x,
            ),
          }));
          moveRequest(d.requestId, "Dispatched");
          log("Dispatched delivery", "delivery", id, `${qty} packages`);
          return { ok: true };
        },
        confirmDelivery: (id, input) => {
          const d = get().deliveries.find((x) => x.id === id);
          if (!d || d.dispatched === null) return { ok: false, error: "Only dispatched deliveries can be confirmed." };
          if (!input.failed && (input.delivered < 0 || input.delivered > d.dispatched)) return { ok: false, error: `Delivered must be between 0 and ${d.dispatched}.` };
          if (!input.failed && !input.confirmedBy.trim()) return { ok: false, error: "Record who confirmed at the school." };
          const status = deliveryOutcome(d.dispatched, input.failed ? 0 : input.delivered, input.failed);
          const failed = status === "Failed / rescheduled";
          set((s) => ({
            deliveries: s.deliveries.map((x) =>
              x.id === id
                ? { ...x, delivered: failed ? 0 : input.delivered, confirmedBy: input.confirmedBy, confirmedAt: failed ? null : now(), issue: input.issue, comments: input.comments, status, history: [...x.history, { status, at: now(), by: ROLE_LABEL[s.role] }] }
                : x,
            ),
          }));
          if (failed) {
            // Return the request to Approved so it can be re-planned; record the reason.
            set((s) => ({ requests: s.requests.map((r) => (r.id === d.requestId ? { ...r, status: "Approved", history: [...r.history, { status: "Approved", at: now(), by: ROLE_LABEL[s.role], note: `Delivery failed: ${input.issue}` }] } : r)) }));
          } else moveRequest(d.requestId, "Delivered", status === "Partially delivered" ? `Partial: ${input.delivered}/${d.dispatched}` : undefined);
          log(`Delivery ${status}`, "delivery", id, `${input.delivered} confirmed by ${input.confirmedBy}`);
          return { ok: true };
        },

        /* ---------- Products ---------- */
        saveProduct: (p) => {
          if (!p.name.trim()) return { ok: false, error: "Product name is required." };
          if (p.unitCost < 0) return { ok: false, error: "Unit cost can't be negative." };
          const id = p.id ?? uid("PRD");
          set((s) => ({ products: p.id ? s.products.map((x) => (x.id === p.id ? { ...x, ...p, id } : x)) : [{ ...p, id }, ...s.products] }));
          log(p.id ? "Updated product" : "Added product", "product", id, p.name);
          return { ok: true, id };
        },
        savePackage: (pkg) => {
          set((s) => ({ packages: s.packages.some((x) => x.id === pkg.id) ? s.packages.map((x) => (x.id === pkg.id ? pkg : x)) : [...s.packages, pkg] }));
          log("Saved breakfast package", "package", pkg.id, pkg.name);
        },
        adjustStock: (productId, qty, reason) => {
          pushTx({ productId, qty, type: "adjustment", unitValue: 0, ref: reason });
          log("Stock adjustment", "inventory", productId, `${qty > 0 ? "+" : ""}${qty} · ${reason}`);
        },

        /* ---------- Suppliers & procurement ---------- */
        saveSupplier: (sup) => {
          if (!sup.name.trim()) return { ok: false, error: "Supplier name is required." };
          const id = sup.id ?? uid("SUP");
          set((s) => ({ suppliers: sup.id ? s.suppliers.map((x) => (x.id === sup.id ? { ...x, ...sup, id } : x)) : [{ ...sup, id }, ...s.suppliers] }));
          log(sup.id ? "Updated supplier" : "Added supplier", "supplier", id, sup.name);
          return { ok: true, id };
        },
        createPO: (po) => {
          if (!po.items.length || po.items.some((i) => i.qty <= 0)) return { ok: false, error: "Add at least one item with a quantity." };
          const id = uid("PO");
          set((s) => ({ purchaseOrders: [{ ...po, id, status: "Requested", invoiceNo: "", createdAt: day(0), receivedAt: null, paidAt: null }, ...s.purchaseOrders] }));
          log("Created purchase request", "purchase_order", id, po.kind);
          return { ok: true, id };
        },
        advancePO: (id, invoiceNo) => {
          const s = get();
          const po = s.purchaseOrders.find((x) => x.id === id);
          if (!po) return { ok: false, error: "Order not found." };
          const flow = po.kind === "donation" ? ["Requested", "Ordered", "Received"] : ["Requested", "Quoted", "Ordered", "Received", "Paid"];
          const idx = flow.indexOf(po.status);
          if (idx === flow.length - 1) return { ok: false, error: "Order already complete." };
          const next = flow[idx + 1] as PurchaseOrder["status"];
          const patch: Partial<PurchaseOrder> = { status: next };
          if (next === "Received") {
            patch.receivedAt = day(0);
            // Donations are valued at market price; purchases at the price actually paid.
            for (const i of po.items) pushTx({ productId: i.productId, qty: i.qty, type: po.kind === "donation" ? "donated" : "received", unitValue: po.kind === "donation" ? i.marketPrice : i.unitPrice, ref: id });
          }
          if (next === "Paid") {
            patch.paidAt = day(0);
            patch.invoiceNo = invoiceNo || po.invoiceNo;
            const amount = po.items.reduce((a, i) => a + i.qty * i.unitPrice, 0);
            const cat = s.products.find((p) => p.id === po.items[0]?.productId)?.category === "Packaging" ? "Packaging" : "Product purchases";
            set((st) => ({ expenses: [{ id: uid("EXP"), date: day(0), category: cat, amount, description: `Supplier payment — ${id}`, schoolId: null, supplierId: po.supplierId, fundingSource: "Operating funds", poId: id }, ...st.expenses] }));
          }
          set((st) => ({ purchaseOrders: st.purchaseOrders.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
          log(`Purchase order → ${next}`, "purchase_order", id);
          return { ok: true };
        },

        /* ---------- Volunteers ---------- */
        saveVolunteer: (v) => {
          if (!v.name.trim() || !v.email.trim()) return { ok: false, error: "Name and email are required." };
          const id = v.id ?? uid("VOL");
          set((s) => ({ volunteers: v.id ? s.volunteers.map((x) => (x.id === v.id ? { ...x, ...v, id } : x)) : [{ ...v, id }, ...s.volunteers] }));
          log(v.id ? "Updated volunteer" : "Added volunteer", "volunteer", id, v.name);
          return { ok: true, id };
        },
        saveActivity: (a) => {
          if (!a.title.trim()) return { ok: false, error: "Give the activity a title." };
          const vols = get().volunteers;
          if (a.type === "Delivery" || a.type === "School coordination") {
            const blocked = a.assignments.map((x) => vols.find((v) => v.id === x.volunteerId)).filter((v) => v && !v.safeguardingApproved);
            if (blocked.length) return { ok: false, error: `${blocked.map((v) => v!.name).join(", ")} need safeguarding approval before school visits.` };
          }
          const id = a.id ?? uid("ACT");
          set((s) => ({ activities: a.id ? s.activities.map((x) => (x.id === a.id ? { ...x, ...a, id } : x)) : [{ ...a, id, notified: false }, ...s.activities] }));
          log(a.id ? "Updated activity" : "Created activity", "activity", id, a.title);
          return { ok: true, id };
        },
        recordAttendance: (activityId, volunteerId, attended, hours) => {
          set((s) => ({
            activities: s.activities.map((a) =>
              a.id === activityId ? { ...a, assignments: a.assignments.map((x) => (x.volunteerId === volunteerId ? { ...x, attended, hours: attended ? hours : 0 } : x)) } : a,
            ),
          }));
          log("Recorded attendance", "activity", activityId, volunteerId);
        },
        notifyActivity: (activityId) => {
          set((s) => ({ activities: s.activities.map((a) => (a.id === activityId ? { ...a, notified: true } : a)) }));
          log("Sent activity reminder", "activity", activityId);
        },

        /* ---------- Finance ---------- */
        addExpense: (e) => {
          if (e.amount <= 0) return { ok: false, error: "Amount must be greater than zero." };
          if (!e.description.trim()) return { ok: false, error: "Add a description." };
          const id = uid("EXP");
          set((s) => ({ expenses: [{ ...e, id }, ...s.expenses] }));
          log("Recorded expense", "expense", id, `₹${e.amount} ${e.category}`);
          return { ok: true, id };
        },
        addContribution: (c) => {
          if (c.amount <= 0) return { ok: false, error: "Amount must be greater than zero." };
          const id = uid("CON");
          set((s) => ({ contributions: [{ ...c, id }, ...s.contributions] }));
          log("Recorded contribution", "contribution", id, `₹${c.amount} ${c.type}`);
          return { ok: true, id };
        },

        /* ---------- Feedback / enquiries / settings ---------- */
        addFeedback: (f) => {
          const id = uid("FB");
          set((s) => ({ feedback: [{ ...f, id }, ...s.feedback] }));
          log("Recorded feedback", "feedback", id);
        },
        submitEnquiry: (e) => set((s) => ({ enquiries: [{ ...e, id: uid("ENQ"), createdAt: now(), status: "New" }, ...s.enquiries] })),
        setEnquiryStatus: (id, status) => {
          set((s) => ({ enquiries: s.enquiries.map((x) => (x.id === id ? { ...x, status } : x)) }));
          log(`Enquiry → ${status}`, "enquiry", id);
        },
        updateSettings: (patch) => {
          set((s) => ({ settings: { ...s.settings, ...patch } }));
          log("Updated settings", "settings", "global");
        },
      };
    },
    { name: "first-breakfast-demo-v2", skipHydration: true },
  ),
);
