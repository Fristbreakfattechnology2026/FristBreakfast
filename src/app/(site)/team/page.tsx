import type { Metadata } from "next";
import { Mail, ShieldCheck } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { PageHero } from "@/components/site/blocks";
import { contact } from "@/lib/site";

export const metadata: Metadata = {
  title: "Team platform",
  robots: { index: false, follow: false },
};

export default function TeamPage() {
  return (
    <>
      <PageHero
        image="/images/volunteers-packing.webp"
        eyebrow="Team platform"
        title="Our team platform is launching soon."
        lead="The secure workspace for First Breakfast staff and volunteers is being set up. Team members will receive an email invitation to sign in."
      />
      <section className="section">
        <div className="container-page grid max-w-3xl gap-4 sm:grid-cols-2">
          <div className="rounded-2xl bg-white p-6 ring-1 ring-line">
            <ShieldCheck className="size-6 text-teal-600" />
            <h2 className="mt-4 text-lg font-bold text-teal-950">Invitation only</h2>
            <p className="mt-1 text-ink-soft">Accounts are created by our administrators. There is no public sign-up.</p>
          </div>
          <div className="rounded-2xl bg-white p-6 ring-1 ring-line">
            <Mail className="size-6 text-teal-600" />
            <h2 className="mt-4 text-lg font-bold text-teal-950">Part of the team?</h2>
            <p className="mt-1 text-ink-soft">
              Write to <a href={`mailto:${contact.email}`} className="font-semibold text-teal-700 underline">{contact.email}</a> if you are expecting access.
            </p>
          </div>
          <div className="sm:col-span-2">
            <ButtonLink href="/" variant="secondary">Back to the website</ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
