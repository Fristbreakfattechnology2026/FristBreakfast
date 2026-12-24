"use server";

import { z } from "zod";
import { sendAuthEmail } from "@/lib/auth-links";

/** "Forgot password": emails a reset link through Brevo. Always answers the same way, so it can't reveal which emails have accounts. */
export async function requestPasswordReset(input: unknown): Promise<{ ok: true }> {
  const parsed = z.object({ email: z.email() }).safeParse(input);
  if (parsed.success) {
    const res = await sendAuthEmail("recovery", parsed.data.email.toLowerCase());
    if (!res.ok && res.error !== "not_found") console.error("Password reset email failed:", res.error);
  }
  return { ok: true };
}
