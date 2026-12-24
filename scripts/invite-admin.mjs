// One-time bootstrap: invite the first Super Admin (or resend their invitation).
// Usage:  node --env-file=.env.local scripts/invite-admin.mjs "Full Name" person@example.com [https://www.firstbreakfast.in]
// The link is created here and emailed through Brevo with our own template (button + the full link as text).
// After this, the Super Admin invites everyone else from /platform/team.
import { createClient } from "@supabase/supabase-js";

const [name, rawEmail, site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"] = process.argv.slice(2);
const email = rawEmail?.toLowerCase();
if (!name || !email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
  console.error('Usage: node --env-file=.env.local scripts/invite-admin.mjs "Full Name" person@example.com [siteUrl]');
  process.exit(1);
}
const { NEXT_PUBLIC_SUPABASE_URL: url, SUPABASE_SECRET_KEY: key, BREVO_API_KEY: brevo, EMAIL_FROM: from, EMAIL_FROM_NAME: fromName = "First Breakfast" } = process.env;
if (!url || !key || !brevo || !from) {
  console.error("NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, BREVO_API_KEY and EMAIL_FROM must be set (run with --env-file=.env.local).");
  process.exit(1);
}

const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
// New person -> "invite" link (creates the account). Already invited -> fresh "magiclink".
// The link goes straight to our own callback page with a one-time token, so it doesn't depend on
// Supabase's email templates or redirect-URL settings.
let type = "invite";
let res = await admin.auth.admin.generateLink({ type, email, options: { data: { full_name: name } } });
if (res.error && /already|registered|exists/i.test(res.error.message)) {
  type = "magiclink";
  res = await admin.auth.admin.generateLink({ type, email });
}
if (res.error) {
  console.error("Couldn't create the invitation link:", res.error.message);
  process.exit(1);
}
const uid = res.data.user.id;
const redirectTo = `${site.replace(/\/$/, "")}/platform/set-password`;
const link = `${site.replace(/\/$/, "")}/platform/auth/callback?token_hash=${encodeURIComponent(res.data.properties.hashed_token)}&type=${type}&next=/platform/set-password`;

const p = await admin.from("profiles").upsert({ id: uid, full_name: name });
const r = await admin.from("user_roles").upsert({ user_id: uid, role: "super_admin" });
if (p.error || r.error) {
  console.error("Saving the Super Admin role failed:", (p.error ?? r.error).message);
  process.exit(1);
}

const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const html = `<!doctype html><html><body style="margin:0;background:#f3f8f7;font-family:Arial,Helvetica,sans-serif;color:#0f2e2b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#0f4c47;color:#ffffff;padding:24px 28px;font-size:20px;font-weight:bold">First Breakfast · Operations</td></tr>
<tr><td style="padding:28px">
<p style="margin:0 0 12px;font-size:16px">Hi ${esc(name)},</p>
<p style="margin:0 0 20px;font-size:15px;line-height:1.6">You've been added to the First Breakfast operations platform as <strong>Super Admin</strong>. Click the button to set your password. You will then set up two step verification with an authenticator app.</p>
<p style="margin:0 0 24px"><a href="${link}" style="display:inline-block;background:#0f4c47;color:#ffffff;text-decoration:none;font-weight:bold;padding:14px 26px;border-radius:999px">Accept invitation</a></p>
<p style="margin:0 0 6px;font-size:13px;color:#5b6b69">If the button doesn't work, copy this link into your browser:</p>
<p style="margin:0 0 20px;font-size:12px;word-break:break-all"><a href="${link}" style="color:#0f4c47">${esc(link)}</a></p>
<p style="margin:0;font-size:13px;color:#5b6b69">This link works once and expires in 24 hours. If you weren't expecting this, ignore this email.</p>
</td></tr></table></td></tr></table></body></html>`;
const text = `Hi ${name},\n\nYou've been added to the First Breakfast operations platform as Super Admin.\nOpen this link to set your password (works once, expires in 24 hours):\n\n${link}\n`;

const sent = await fetch("https://api.brevo.com/v3/smtp/email", {
  method: "POST",
  headers: { "api-key": brevo, "content-type": "application/json", accept: "application/json" },
  body: JSON.stringify({
    sender: { email: from, name: fromName },
    to: [{ email, name }],
    subject: "Your First Breakfast platform invitation",
    htmlContent: html,
    textContent: text,
    // Keep the link exactly as generated: Brevo's click tracking would rewrite it.
    headers: { "X-Mailin-Tag": "invite" },
  }),
});
if (!sent.ok) {
  console.error("Brevo refused the email:", sent.status, await sent.text());
  process.exit(1);
}
console.log(`Invitation emailed to ${email} (Super Admin). The link opens ${redirectTo}`);
