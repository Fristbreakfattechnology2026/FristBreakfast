/**
 * Sign-in rule: a password alone is not enough. A session only counts once the person has also
 * proved they own the email address: the emailed sign-in code ("otp"), or an invite / password
 * reset link (which also arrive by email). Supabase records how a session was created in the
 * JWT's `amr` claim; a password-only session has just "password".
 *
 * Keep in sync with public.session_email_verified() in supabase/migrations/0004_email_code_login.sql.
 */
export const EMAIL_METHODS = ["otp", "magiclink", "invite", "recovery", "email/signup", "email_change"];

type Amr = { method?: string } | string;

export function isEmailVerified(amr: unknown): boolean {
  if (!Array.isArray(amr)) return false;
  return (amr as Amr[]).some((m) => EMAIL_METHODS.includes(typeof m === "string" ? m : (m?.method ?? "")));
}
