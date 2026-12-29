"use server";

import { after } from "next/server";
import { z } from "zod";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { emailLayout, notifyList, sendEmail } from "@/lib/email";
import { ENQUIRY_TYPES, type EnquiryType } from "@/lib/domain/types";
import { contact } from "@/lib/site";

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

/** What the person is told in their thank-you email, by form. */
const REPLY: Record<EnquiryType, { subject: string; title: string; body: string }> = {
  School: {
    subject: "Thank you for contacting First Breakfast",
    title: "We have received your school's request",
    body: "Thank you for reaching out on behalf of your school. A member of our team will contact you within a few working days to understand your students' breakfast needs and talk through the next steps. We only ever ask for numbers for the whole school, never details about individual students.",
  },
  Volunteer: {
    subject: "Thank you for offering to volunteer with First Breakfast",
    title: "Thank you for offering your time",
    body: "We have received your details. We will get in touch soon to share upcoming packing and delivery sessions in Tiptur that match the days and times you gave us. Anyone visiting a school goes through our safeguarding and school approval process first, and we will guide you through it.",
  },
  "Food partner": {
    subject: "Thank you for your interest in partnering with First Breakfast",
    title: "Thank you for wanting to supply or donate food",
    body: "We have received your details. Our team will review them and get back to you to talk about products, quantities, delivery and our quality and food safety checks.",
  },
  "Corporate / CSR": {
    subject: "Thank you for your interest in supporting First Breakfast",
    title: "Thank you for wanting to support First Breakfast",
    body: "We have received your request. Our founder will reply personally to talk about how your organisation can help, whether through funding, product donations or employee volunteering, and how we report on what your support makes possible.",
  },
  Mentor: {
    subject: "Thank you for offering to mentor First Breakfast",
    title: "Thank you for offering your expertise",
    body: "We have received your details. We will be in touch to understand where your experience fits best, whether that is operations, nutrition, food safety, technology or governance.",
  },
  General: {
    subject: "Thank you for contacting First Breakfast",
    title: "We have received your message",
    body: "Thank you for getting in touch. A member of our team will read your message and get back to you as soon as possible.",
  },
};

/** "Hi Priya": first name only, letters only, so the auto-reply can't be used to send someone else arbitrary text. */
const greetingName = (name: string) => (name.split(/\s+/)[0] ?? "").replace(/[^\p{L}'.]/gu, "").slice(0, 40);

/** Public website forms: validate, save with consent timestamp, then email the team and thank the sender. */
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

  // Emails go out right after the visitor sees "Sent", so the form never waits on the email service.
  after(async () => {
    const reply = REPLY[d.type];
    const first = greetingName(d.name);
    await Promise.all([
      sendEmail({
        to: [d.email],
        subject: reply.subject,
        replyTo: { email: contact.email, name: "First Breakfast" },
        html: emailLayout(
          reply.title,
          [["Email", contact.email], ["Phone", contact.phone]],
          `${first ? `Hi ${first}, ` : ""}${reply.body} If you need anything in the meantime, just reply to this email.`,
        ),
      }),
      sendEmail({
        to: notifyList(),
        subject: `New ${d.type.toLowerCase()} enquiry from ${d.name}`,
        replyTo: { email: d.email, name: d.name },
        html: emailLayout(`New ${d.type} enquiry`, [
          ["Name", d.name], ["Email", d.email], ["Phone", d.phone], ["Organisation", d.org], ["Message", d.message],
          ...Object.entries(d.details).filter(([k]) => !/name|email|phone|message/i.test(k)) as [string, string][],
        ], "Reply to this email to respond directly. The enquiry is also in the platform's Enquiries inbox. They have been sent an automatic thank you."),
      }),
    ]);
  });
  return { ok: true };
}
