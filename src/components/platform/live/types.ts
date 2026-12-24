import type { RequestStatus, SchoolStatus, Role } from "@/lib/domain/types";

export type SchoolRow = {
  id: string; name: string; address: string; area: string; principal: string; phone: string; email: string;
  students_needing_support: number; preferred_qty: number; delivery_days: string[]; instructions: string;
  status: SchoolStatus; first_engaged: string | null; created_at: string;
};
export type NoteRow = { id: string; school_id: string; body: string; created_at: string; author_name: string };
export type RequestRow = {
  id: string; school_id: string; school_name: string; school_area: string; requested_date: string; qty: number;
  package_id: string; package_name: string; special: string; comments: string; status: RequestStatus; created_at: string;
  events: { status: RequestStatus; at: string; by: string }[];
};
export type PackageRow = { id: string; name: string; items: { name: string; qty: number }[] };
export type EnquiryRow = {
  id: string; type: string; name: string; email: string; phone: string | null; org: string | null; message: string | null;
  details: Record<string, string>; status: "New" | "Contacted" | "Closed"; created_at: string;
};
export type MemberRow = {
  id: string; email: string; name: string; role: Role | null; invited_at: string | null; confirmed: boolean;
  last_sign_in_at: string | null; mfa: boolean;
};
