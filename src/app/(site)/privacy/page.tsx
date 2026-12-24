import type { Metadata } from "next";
import { PageHero } from "@/components/site/blocks";

export const metadata: Metadata = { title: "Privacy notice" };

const items = [
  { h: "What we collect", p: "Only what you give us in our forms: your name, contact details, organisation and message. For schools, we collect figures for the whole school only." },
  { h: "What we never collect", p: "We do not collect individual students' names, phone numbers, photographs or personal circumstances, and we do not create student profiles." },
  { h: "Why we use it", p: "To respond to your enquiry, coordinate volunteering and partnerships, and run breakfast operations." },
  { h: "Who can see it", p: "Only authorised First Breakfast team members, each with an individual login and only the access their role requires." },
  { h: "How long we keep it", p: "Only as long as needed for the purpose it was collected, in line with our data-retention policy." },
  { h: "Your rights", p: "You can ask us to access, correct or delete your information at any time by writing to sharath@firstbreakfast.in." },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero image="/images/classroom-young.webp" eyebrow="Privacy notice" title="Your information, handled with care." lead="Draft for review, to be finalised with legal advice before launch." />
      <section className="section !pt-10">
        <div className="container-page max-w-3xl">
          <div className="grid gap-4">
            {items.map((i) => (
              <article key={i.h} className="rounded-2xl bg-white p-6 ring-1 ring-line sm:p-8">
                <h2 className="t-h3 !text-xl">{i.h}</h2>
                <p className="mt-2 text-ink-soft">{i.p}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
