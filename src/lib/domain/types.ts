/* ------------------------------------------------------------------
 * First Breakfast — domain model.
 * Mirrors the relational schema in /supabase/migrations so the demo
 * store can be swapped for Supabase without touching the UI.
 * ------------------------------------------------------------------ */

export type ISODate = string; // YYYY-MM-DD
export type ISODateTime = string;

export type Role = "super_admin" | "management" | "ops" | "volunteer_coord" | "finance";

export type Note = { id: string; at: ISODateTime; author: string; text: string };

export const SCHOOL_STATUSES = [
  "Lead",
  "Contacted",
  "Meeting scheduled",
  "Assessment in progress",
  "Approved for pilot",
  "Active",
  "Temporarily paused",
  "Closed",
] as const;
export type SchoolStatus = (typeof SCHOOL_STATUSES)[number];

export type School = {
  id: string;
  name: string;
  address: string;
  area: string;
  contactName: string;
  principal: string;
  phone: string;
  email: string;
  studentsNeedingSupport: number;
  preferredQty: number;
  deliveryDays: string[];
  instructions: string;
  status: SchoolStatus;
  firstEngaged: ISODate;
  notes: Note[];
  region: string;
};

export const PRODUCT_CATEGORIES = ["Fruits", "Nutrition bars", "Juices", "Packaging", "Other supplies"] as const;
export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export type Product = {
  id: string;
  name: string;
  category: ProductCategory;
  supplierId: string | null;
  unit: string;
  unitCost: number;
  expiry: ISODate | null;
  storage: string;
  allergens: string;
  specs: string;
  active: boolean;
  image?: string;
};

export type BreakfastPackage = {
  id: string;
  name: string;
  region: string;
  items: { productId: string; qty: number }[];
  active: boolean;
};

export const SUPPLY_TYPES = ["paid", "discounted", "donation"] as const;
export type SupplyType = (typeof SUPPLY_TYPES)[number];

export type Supplier = {
  id: string;
  name: string;
  contact: string;
  phone: string;
  email: string;
  location: string;
  supplyType: SupplyType;
  deliveryTerms: string;
  paymentStatus: "Up to date" | "Pending" | "Overdue";
  products: { productId: string; quotedPrice: number; agreedPrice: number }[];
};

export const PO_STATUSES = ["Requested", "Quoted", "Ordered", "Received", "Paid"] as const;
export type POStatus = (typeof PO_STATUSES)[number];

export type PurchaseOrder = {
  id: string;
  supplierId: string;
  kind: SupplyType;
  items: { productId: string; qty: number; unitPrice: number; marketPrice: number }[];
  status: POStatus;
  invoiceNo: string;
  createdAt: ISODate;
  receivedAt: ISODate | null;
  paidAt: ISODate | null;
};

export type InventoryTxType = "received" | "donated" | "used" | "wastage" | "adjustment";
export type InventoryTx = {
  id: string;
  productId: string;
  qty: number; // + in, − out
  type: InventoryTxType;
  unitValue: number; // value used for donation / cost accounting
  ref: string;
  at: ISODateTime;
};

export const REQUEST_STATUSES = [
  "Submitted",
  "Under review",
  "Approved",
  "Scheduled",
  "Packed",
  "Dispatched",
  "Delivered",
  "Cancelled",
] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export type StatusEvent<S extends string> = { status: S; at: ISODateTime; by: string; note?: string };

export type BreakfastRequest = {
  id: string;
  schoolId: string;
  date: ISODate;
  qty: number;
  packageId: string;
  special: string;
  comments: string;
  status: RequestStatus;
  createdAt: ISODateTime;
  history: StatusEvent<RequestStatus>[];
};

export const CHECKLIST = [
  { key: "quantities", label: "Product quantities verified" },
  { key: "expiry", label: "Expiry dates checked" },
  { key: "allergens", label: "Allergen information checked" },
  { key: "packaging", label: "Packaging checked" },
  { key: "storage", label: "Storage requirements followed" },
  { key: "final", label: "Final quantity confirmed" },
] as const;
export type ChecklistKey = (typeof CHECKLIST)[number]["key"];

export type PackingBatch = {
  id: string;
  requestId: string;
  schoolId: string;
  packageId: string;
  qty: number;
  date: ISODate;
  volunteerIds: string[];
  status: "Planned" | "In progress" | "Completed";
  startedAt: ISODateTime | null;
  completedAt: ISODateTime | null;
  packed: number;
  wastage: { productId: string; qty: number }[];
  checklist: Partial<Record<ChecklistKey, boolean>>;
};

export const DELIVERY_STATUSES = [
  "Planned",
  "Ready for dispatch",
  "Dispatched",
  "Delivered",
  "Partially delivered",
  "Failed / rescheduled",
] as const;
export type DeliveryStatus = (typeof DELIVERY_STATUSES)[number];

export type Delivery = {
  id: string;
  requestId: string;
  batchId: string | null;
  schoolId: string;
  date: ISODate;
  planned: number;
  dispatched: number | null;
  delivered: number | null;
  volunteerId: string | null;
  vehicle: string;
  dispatchTime: string | null;
  status: DeliveryStatus;
  confirmedBy: string;
  confirmedAt: ISODateTime | null;
  issue: string;
  comments: string;
  history: StatusEvent<DeliveryStatus>[];
};

export const VOLUNTEER_ACTIVITIES = [
  "Food collection",
  "Packing",
  "Quality checks",
  "Delivery",
  "School coordination",
  "Administration",
  "Photography / communications",
] as const;
export type VolunteerActivityType = (typeof VOLUNTEER_ACTIVITIES)[number];

export type Volunteer = {
  id: string;
  name: string;
  email: string;
  phone: string;
  area: string;
  availability: string[];
  preferred: VolunteerActivityType[];
  skills: string;
  registeredAt: ISODate;
  status: "Pending" | "Active" | "Inactive";
  safeguardingApproved: boolean;
};

export type Activity = {
  id: string;
  type: VolunteerActivityType;
  title: string;
  date: ISODate;
  start: string;
  end: string;
  location: string;
  batchId: string | null;
  assignments: { volunteerId: string; attended: boolean | null; hours: number }[];
  notified: boolean;
};

export const EXPENSE_CATEGORIES = [
  "Product purchases",
  "Transport",
  "Packaging",
  "Storage",
  "Operational",
  "Volunteer events",
  "Other pilot expenses",
] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export type Expense = {
  id: string;
  date: ISODate;
  category: ExpenseCategory;
  amount: number;
  description: string;
  schoolId: string | null;
  supplierId: string | null;
  fundingSource: string;
  poId?: string;
};

export type Contribution = {
  id: string;
  date: ISODate;
  type: "Cash" | "In-kind";
  source: string;
  amount: number;
  description: string;
};

export type Feedback = {
  id: string;
  schoolId: string;
  date: ISODate;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
};

export const ENQUIRY_TYPES = ["School", "Volunteer", "Food partner", "Corporate / CSR", "Mentor", "General"] as const;
export type EnquiryType = (typeof ENQUIRY_TYPES)[number];

export type Enquiry = {
  id: string;
  type: EnquiryType;
  name: string;
  email: string;
  phone: string;
  org: string;
  message: string;
  details: Record<string, string>;
  createdAt: ISODateTime;
  status: "New" | "Contacted" | "Converted" | "Closed";
};

export type AuditEntry = {
  id: string;
  at: ISODateTime;
  actor: string;
  role: Role;
  action: string;
  entity: string;
  entityId: string;
  detail: string;
};

export type NotificationKey =
  | "request_submitted"
  | "request_confirmed"
  | "stock_low"
  | "packing_reminder"
  | "confirmation_missing"
  | "payment_outstanding"
  | "cost_spike"
  | "monthly_report";

export type Settings = {
  countingMethod: string;
  notifications: Record<NotificationKey, boolean>;
  costSpikeThreshold: number; // % increase that triggers an alert
  lowStockDays: number;
};
