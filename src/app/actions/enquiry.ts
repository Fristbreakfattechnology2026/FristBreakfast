"use server";

import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { emailLayout, notifyList, sendEmail } from "@/lib/email";
import { ENQUIRY_TYPES } from "@/lib/domain/types";

const schema = z.object({
  type: z.enum(ENQUIRY_TYPES),
  name: z.string().trim().min(1).max(120),
  email: z.email().max(200),
  phone: z.string().trim().max(40).optional().default(""),
  org: z.string().trim().max(200).optional().default(""),
  message: z.string().trim().max(5000).optional().default(""),
  details: z.record(z.string(), z.string().max(2000)).optional().default({}),
  consent: z.literal(true),
  website: z.string().max(0).optional(), // honeypot: real people leave it empty
});

export type EnquiryResult = { ok: true } | { ok: false; error: string };

/** Public website forms: validate, save with consent timestamp, notify the team by email. */
export async function submitEnquiry(input: unknown): Promise<EnquiryResult> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please check the highlighted fields and try again." };
  const d = parsed.data;
  if (d.website) return { ok: true }; // bot: pretend success, store nothing

  const { error } = await supabaseAdmin().from("enquiries").insert({
    type: d.type, name: d.name, email: d.email, phone: d.phone || null, org: d.org || null,
    message: d.message || null, details: d.details, consent_at: new Date().toISOString(), status: "New",
  });
  if (error) {
    console.error("enquiry insert failed", error);
    return { ok: false, error: "Sorry, we couldn't send that just now. Please try again, or email us directly." };
  }

  await sendEmail({
    to: notifyList(),
    subject: `New ${d.type.toLowerCase()} enquiry from ${d.name}`,
    replyTo: { email: d.email, name: d.name },
    html: emailLayout(`New ${d.type} enquiry`, [
      ["Name", d.name], ["Email", d.email], ["Phone", d.phone], ["Organisation", d.org], ["Message", d.message],
      ...Object.entries(d.details).filter(([k]) => !/name|email|phone|message/i.test(k)) as [string, string][],
    ], "Reply to this email to respond directly. The enquiry is also in the platform's Enquiries inbox."),
  });
  return { ok: true };
}
