import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { socialIcons } from "@/components/site/social-icons";
import { PageHero } from "@/components/site/blocks";
import { ContactForm } from "@/components/site/forms";
import { contact, socials } from "@/lib/site";

export const metadata: Metadata = { title: "Contact us" };

const channels = [
  { icon: Mail, title: "Email us", value: contact.email, href: `mailto:${contact.email}` },
  { icon: Phone, title: "Call us", value: contact.phone, href: contact.phoneHref },
  { icon: MapPin, title: "Based in", value: contact.address, href: undefined },
];


export default function ContactPage() {
  return (
    <>
      <PageHero image="/images/children-bench.webp" eyebrow="Contact us" title="Let's talk breakfast." lead="Schools, volunteers, food partners and companies — send us a message, call or email us directly." />
      <section className="section !pt-10 sm:!pt-14">
        <div className="container-page grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:gap-10">
          <div className="grid content-start gap-3">
            {channels.map((c) => {
              const inner = (
                <>
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-teal-100 text-teal-700">
                    <c.icon className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm text-ink-soft">{c.title}</span>
                    <span className="block truncate font-semibold text-teal-950 group-hover:text-teal-700">{c.value}</span>
                  </span>
                </>
              );
              const cls = "group flex items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-line transition-shadow hover:shadow-soft";
              return c.href ? <a key={c.title} href={c.href} className={cls}>{inner}</a> : <div key={c.title} className={cls}>{inner}</div>;
            })}
            <div className="rounded-2xl bg-teal-900 p-6 text-teal-100">
              <p className="font-semibold text-white">Follow our journey</p>
              <p className="mt-1 text-sm text-teal-200">Updates from the Tiptur pilot as it takes shape.</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {socials.map((s) => {
                  const Icon = socialIcons[s.label];
                  return (
                    <li key={s.label}>
                      <a href={s.href} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full bg-white/10 px-4 text-sm font-medium text-white ring-1 ring-white/20 hover:bg-white/20">
                        <Icon className="size-4" /> {s.label}
                      </a>
                    </li>
                  );
                })}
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
