import type { Metadata } from "next";
import { Building2, HeartHandshake, Mail, MapPin, Users } from "lucide-react";
import { PageHero } from "@/components/site/blocks";
import { ContactForm } from "@/components/site/forms";
import { socials } from "@/lib/site";

export const metadata: Metadata = { title: "Contact us" };

const channels = [
  { icon: Mail, title: "General enquiries", value: "hello@firstbreakfast.in" },
  { icon: Building2, title: "School partnerships", value: "schools@firstbreakfast.in" },
  { icon: Users, title: "Volunteer enquiries", value: "volunteer@firstbreakfast.in" },
  { icon: HeartHandshake, title: "Corporate partnerships", value: "partners@firstbreakfast.in" },
];

export default function ContactPage() {
  return (
    <>
      <PageHero image="/images/children-bench.webp" eyebrow="Contact us" title="Let's talk breakfast." lead="Send us a message or write to the right team directly." />
      <section className="section !pt-10 sm:!pt-14">
        <div className="container-page grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:gap-10">
          <div className="grid content-start gap-3">
            {channels.map((c) => (
              <a key={c.title} href={`mailto:${c.value}`} className="group flex items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-line transition-shadow hover:shadow-soft">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-teal-100 text-teal-700">
                  <c.icon className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm text-ink-soft">{c.title}</span>
                  <span className="block truncate font-semibold text-teal-950 group-hover:text-teal-700">{c.value}</span>
                </span>
              </a>
            ))}
            <div className="rounded-2xl bg-teal-900 p-6 text-teal-100">
              <p className="flex items-center gap-2 text-white"><MapPin className="size-4 text-teal-300" /> Bengaluru, Karnataka</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} className="inline-flex h-10 items-center rounded-full bg-white/10 px-4 text-sm font-medium text-white ring-1 ring-white/20 hover:bg-white/20">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="rounded-3xl bg-white p-6 shadow-soft ring-1 ring-line sm:p-10">
            <h2 className="t-h3">Send us a message</h2>
            <p className="mt-2 mb-8 text-ink-soft">We usually reply within a few working days.</p>
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
