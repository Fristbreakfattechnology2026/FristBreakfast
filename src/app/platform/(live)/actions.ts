"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { AccessError, PLATFORM_ROLES, requireAccess } from "@/lib/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { SITE_URL } from "@/lib/supabase/env";
import { emailLayout, sendEmail } from "@/lib/email";
import { canTransitionRequest } from "@/lib/domain/logic";
import { REQUEST_STATUSES, SCHOOL_STATUSES, type Role } from "@/lib/domain/types";

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

/** Turns thrown errors and database errors into short, human messages. */
async function run(fn: () => Promise<ActionResult>): Promise<ActionResult> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof AccessError) return { ok: false, error: e.message };
    if (e instanceof z.ZodError) return { ok: false, error: e.issues[0]?.message ?? "Please check the form." };
    console.error(e);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}

function dbError(error: { code?: string; message: string } | null): ActionResult | null {
  if (!error) return null;
  if (error.code === "23505") return { ok: false, error: "This school already has a request for that date." };
  if (error.code === "42501") return { ok: false, error: "Your role doesn't allow this action." };
  if (error.message.includes("Invalid request transition")) return { ok: false, error: "That status change isn't allowed from the current status." };
  console.error(error);
  return { ok: false, error: "The database rejected this change. Please try again." };
}

/* ───────────── Schools ───────────── */

const schoolSchema = z.object({
  id: z.uuid().optional(),
  name: z.string().trim().min(2, "Enter the school name.").max(200),
  address: z.string().trim().max(300).default(""),
  area: z.string().trim().max(120).default(""),
  principal: z.string().trim().max(120).default(""),
  phone: z.string().trim().max(40).default(""),
  email: z.union([z.email("Enter a valid email."), z.literal("")]).default(""),
  students_needing_support: z.coerce.number().int().min(0).max(100000).default(0),
  preferred_qty: z.coerce.number().int().min(0).max(100000).default(0),
  delivery_days: z.array(z.enum(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"])).default([]),
  instructions: z.string().trim().max(1000).default(""),
  status: z.enum(SCHOOL_STATUSES).default("Lead"),
});

export async function saveSchool(input: unknown) {
  return run(async () => {
    const { supabase } = await requireAccess("schools");
    const { id, ...row } = schoolSchema.parse(input);
    if (id) {
      const { error } = await supabase.from("schools").update({ ...row, updated_at: new Date().toISOString() }).eq("id", id);
      return dbError(error) ?? { ok: true, id };
    }
    const { data, error } = await supabase.from("schools").insert({ ...row, first_engaged: new Date().toISOString().slice(0, 10) }).select("id").single();
    return dbError(error) ?? { ok: true, id: data!.id };
  });
}

export async function addSchoolNote(schoolId: string, body: string) {
  return run(async () => {
    const { supabase } = await requireAccess("schools");
    const text = z.string().trim().min(1, "Write a note first.").max(2000).parse(body);
    const { error } = await supabase.from("school_notes").insert({ school_id: z.uuid().parse(schoolId), body: text });
    return dbError(error) ?? { ok: true };
  });
}

/* ───────────── Requests ───────────── */

const requestSchema = z.object({
  school_id: z.uuid("Choose a school."),
  requested_date: z.iso.date("Choose a date."),
  qty: z.coerce.number().int().min(1, "At least 1 breakfast.").max(5000),
  package_id: z.uuid("Choose a package."),
  special: z.string().trim().max(500).default(""),
  comments: z.string().trim().max(1000).default(""),
});

export async function createRequest(input: unknown) {
  return run(async () => {
    const { supabase } = await requireAccess("requests");
    const row = requestSchema.parse(input);
    if (row.requested_date < new Date().toISOString().slice(0, 10)) return { ok: false, error: "The date can't be in the past." };
    const { data, error } = await supabase.from("school_requests").insert(row).select("id").single();
    return dbError(error) ?? { ok: true, id: data!.id };
  });
}

export async function setRequestStatus(id: string, from: string, to: string) {
  return run(async () => {
    const { supabase } = await requireAccess("requests");
    const f = z.enum(REQUEST_STATUSES).parse(from);
    const t = z.enum(REQUEST_STATUSES).parse(to);
    if (!canTransitionRequest(f, t)) return { ok: false, error: "That status change isn't allowed." };
    // `.eq("status", f)` makes the change safe if two people click at the same time.
    const { data, error } = await supabase.from("school_requests").update({ status: t }).eq("id", z.uuid().parse(id)).eq("status", f).select("id");
    if (!error && !data?.length) return { ok: false, error: "Someone else changed this request. Refresh to see the latest status." };
    return dbError(error) ?? { ok: true };
  });
}

/* ───────────── Enquiries ───────────── */

export async function setEnquiryStatus(id: string, status: string) {
  return run(async () => {
    const { supabase } = await requireAccess("enquiries");
    const s = z.enum(["New", "Contacted", "Closed"]).parse(status);
    const { error } = await supabase.from("enquiries").update({ status: s }).eq("id", z.uuid().parse(id));
    return dbError(error) ?? { ok: true };
  });
}

/* ───────────── Team & access (Super Admin only) ───────────── */

const roleEnum = z.enum(PLATFORM_ROLES as [Role, ...Role[]]);

async function origin() {
  const h = await headers();
  const o = h.get("origin");
  return o && /^https?:\/\//.test(o) ? o : SITE_URL;
}

export async function inviteMember(input: unknown) {
  return run(async () => {
    await requireAccess("team");
    const { email, name, role } = z.object({ email: z.email("Enter a valid email."), name: z.string().trim().min(2, "Enter their name.").max(120), role: roleEnum }).parse(input);
    const admin = supabaseAdmin();
    const { data, error } = await admin.auth.admin.inviteUserByEmail(email.toLowerCase(), {
      redirectTo: `${await origin()}/platform/auth/callback?next=/platform/set-password`,
      data: { full_name: name },
    });
    if (error) {
      if (/already|registered|exists/i.test(error.message)) return { ok: false, error: "This email already has an account. Change their role in the list instead." };
      console.error(error);
      return { ok: false, error: "The invitation email couldn't be sent. Check the email address and try again." };
    }
    const uid = data.user.id;
    const p = await admin.from("profiles").upsert({ id: uid, full_name: name });
    const r = await admin.from("user_roles").upsert({ user_id: uid, role });
    return dbError(p.error ?? r.error) ?? { ok: true, id: uid };
  });
}

export async function changeRole(userId: string, role: string) {
  return run(async () => {
    const { viewer } = await requireAccess("team");
    const uid = z.uuid().parse(userId);
    const newRole = roleEnum.parse(role);
    if (uid === viewer.id && newRole !== "super_admin") return { ok: false, error: "You can't remove your own Super Admin access." };
    const admin = supabaseAdmin();
    const del = await admin.from("user_roles").delete().eq("user_id", uid);
    if (del.error) return dbError(del.error)!;
    const { error } = await admin.from("user_roles").insert({ user_id: uid, role: newRole });
    return dbError(error) ?? { ok: true };
  });
}

export async function resendInvite(userId: string) {
  return run(async () => {
    await requireAccess("team");
    const admin = supabaseAdmin();
    const { data } = await admin.auth.admin.getUserById(z.uuid().parse(userId));
    const user = data.user;
    if (!user?.email) return { ok: false, error: "User not found." };
    if (user.last_sign_in_at) return { ok: false, error: "This person has already signed in. They can use 'Forgot password' instead." };
    const link = await admin.auth.admin.generateLink({
      type: "magiclink",
      email: user.email,
      options: { redirectTo: `${await origin()}/platform/auth/callback?next=/platform/set-password` },
    });
    if (link.error) return { ok: false, error: "Couldn't create a new invitation link." };
    const name = (user.user_metadata?.full_name as string) || "";
    const sent = await sendEmail({
      to: [user.email],
      subject: "Your invitation to the First Breakfast platform",
      html: emailLayout("You're invited to the First Breakfast platform", [],
        `Hello${name ? " " + name : ""}, use the button below to set your password and sign in. The link works once and expires in 24 hours.`,
        { label: "Accept invitation", url: link.data.properties.action_link }),
    });
    return sent ? { ok: true } : { ok: false, error: "Couldn't send the email. Try again in a minute." };
  });
}

export async function removeMember(userId: string) {
  return run(async () => {
    const { viewer } = await requireAccess("team");
    const uid = z.uuid().parse(userId);
    if (uid === viewer.id) return { ok: false, error: "You can't remove your own account." };
    const { error } = await supabaseAdmin().auth.admin.deleteUser(uid);
    return error ? { ok: false, error: "Couldn't remove this account." } : { ok: true };
  });
}
