import "server-only";
import { headers } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { SITE_URL } from "@/lib/supabase/env";
import { emailLayout, sendEmail } from "@/lib/email";

/**
 * Login emails (invite, resend, password reset) are created and sent by the app, not by Supabase.
 * The link carries a one-time token_hash straight to our own /platform/auth/callback page, so it
 * doesn't depend on Supabase's email templates, SMTP settings or redirect-URL allow-list.
 */

const TRUSTED = [/^https:\/\/(www\.)?firstbreakfast\.in$/, /^https:\/\/frist-breakfast\.vercel\.app$/, /^http:\/\/localhost:\d+$/];

/** The site address the request came from, if it's one of ours (never trust an arbitrary Origin in a login link). */
export async function siteOrigin() {
  const o = (await headers()).get("origin") ?? "";
  return TRUSTED.some((re) => re.test(o)) || o === SITE_URL ? o : SITE_URL;
}

type Kind = "invite" | "resend" | "recovery";

const COPY: Record<Kind, { subject: string; title: string; intro: (name: string) => string; cta: string }> = {
  invite: {
    subject: "Your invitation to the First Breakfast platform",
    title: "You're invited to the First Breakfast platform",
    intro: (n) => `Hello${n ? " " + n : ""}, you've been given access to the First Breakfast operations platform. Use the button below to set your password. The link works once and expires in 24 hours.`,
    cta: "Accept invitation",
  },
  resend: {
    subject: "Your invitation to the First Breakfast platform",
    title: "Here's a new invitation link",
    intro: (n) => `Hello${n ? " " + n : ""}, use the button below to set your password and sign in. The link works once and expires in 24 hours. Earlier links no longer work.`,
    cta: "Accept invitation",
  },
  recovery: {
    subject: "Reset your First Breakfast password",
    title: "Reset your password",
    intro: (n) => `Hello${n ? " " + n : ""}, we received a request to reset your password. Use the button below to choose a new one. The link works once and expires in 1 hour. If you didn't ask for this, ignore this email.`,
    cta: "Choose a new password",
  },
};

/**
 * Creates a one-time link and emails it. For "invite" a new account is created.
 * Returns the user id, or an error code: "not_found" (no such account), "link" or "email".
 */
export async function sendAuthEmail(
  kind: Kind,
  email: string,
  name = "",
): Promise<{ ok: true; userId: string } | { ok: false; error: "email"; userId: string } | { ok: false; error: "not_found" | "exists" | "link" }> {
  const admin = supabaseAdmin();
  const res =
    kind === "invite"
      ? await admin.auth.admin.generateLink({ type: "invite", email, options: { data: { full_name: name } } })
      : await admin.auth.admin.generateLink({ type: kind === "resend" ? "magiclink" : "recovery", email });
  if (res.error || !res.data.properties?.hashed_token) {
    const msg = res.error?.message ?? "";
    if (/not.*found|no user/i.test(msg)) return { ok: false, error: "not_found" };
    if (/already|registered|exists/i.test(msg)) return { ok: false, error: "exists" };
    console.error("generateLink failed", res.error);
    return { ok: false, error: "link" };
  }
  const otpType = kind === "invite" ? "invite" : kind === "resend" ? "magiclink" : "recovery";
  const url = `${await siteOrigin()}/platform/auth/callback?token_hash=${encodeURIComponent(res.data.properties.hashed_token)}&type=${otpType}&next=/platform/set-password`;
  const who = name || (res.data.user.user_metadata?.full_name as string) || "";
  const c = COPY[kind];
  const sent = await sendEmail({ to: [email], subject: c.subject, html: emailLayout(c.title, [], c.intro(who), { label: c.cta, url }) });
  return sent ? { ok: true, userId: res.data.user.id } : { ok: false, error: "email", userId: res.data.user.id };
}
