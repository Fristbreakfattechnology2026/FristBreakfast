"use server";

import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { emailLayout, sendEmail } from "@/lib/email";

/**
 * Step 2 of signing in. The browser has just signed in with email + password, which gives a
 * password-only session that the platform does not accept. Here we:
 *  1. confirm that password session is real and fresh,
 *  2. email a one-time sign-in code to the account's address (through Brevo),
 *  3. end the password-only session.
 * The browser then signs in with the code (verifyOtp), which creates the session the platform accepts.
 */
export async function sendLoginCode(): Promise<{ ok: true; email: string } | { ok: false; error: string }> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const email = typeof claims?.email === "string" ? claims.email : "";
  const amr = Array.isArray(claims?.amr) ? (claims.amr as { method?: string; timestamp?: number }[]) : [];
  const passwordAt = amr.find((m) => m.method === "password")?.timestamp ?? 0;
  if (!claims?.sub || !email || Date.now() / 1000 - passwordAt > 300) {
    return { ok: false, error: "Please enter your email and password again." };
  }

  // Only team members with a role get a code (and can use the platform).
  const admin = supabaseAdmin();
  const [{ data: roles }, link] = await Promise.all([
    admin.from("user_roles").select("role").eq("user_id", claims.sub).limit(1),
    admin.auth.admin.generateLink({ type: "magiclink", email }),
    supabase.auth.signOut({ scope: "local" }), // drop the password-only session either way
  ]);
  const code = link.data?.properties?.email_otp;

  if (!roles?.length) return { ok: false, error: "Your account doesn't have access to the platform yet. Ask an administrator." };
  if (link.error || !code) {
    console.error("Sign-in code failed", link.error);
    return { ok: false, error: /seconds|rate/i.test(link.error?.message ?? "") ? "Please wait a minute before asking for another code." : "We couldn't create a sign-in code. Please try again." };
  }

  const sent = await sendEmail({
    to: [email],
    subject: `${code} is your First Breakfast sign-in code`,
    html: emailLayout(
      "Your sign-in code",
      [],
      "Enter this code on the sign-in page to finish signing in. It works once and expires in 1 hour. If you didn't just try to sign in, change your password.",
      undefined,
      code,
    ),
  });
  return sent ? { ok: true, email } : { ok: false, error: "We couldn't email your sign-in code. Please try again in a minute." };
}
