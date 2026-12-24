import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { socialIcons } from "./social-icons";
import { Logo } from "./logo";
import { contact, siteNav, socials } from "@/lib/site";

const groups = [
  {
    title: "Explore",
    links: siteNav.map((n) => ({ href: n.href, label: n.label })),
  },
  {
    title: "Get involved",
    links: [
      { href: "/get-involved#schools", label: "For schools" },
      { href: "/get-involved#volunteer", label: "Volunteer" },
      { href: "/get-involved#partner", label: "Food partners" },
      { href: "/get-involved#csr", label: "Corporate / CSR" },
      { href: "/get-involved#mentors", label: "Mentors & advisors" },
    ],
  },
  {
    title: "Organisation",
    links: [
      { href: "/privacy", label: "Privacy notice" },
      { href: "/impact", label: "Transparency" },
      ...(process.env.NEXT_PUBLIC_PLATFORM_ENABLED === "on" ? [{ href: "/platform/login", label: "Team login" }] : []),
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-teal-950 text-teal-100">
      <div aria-hidden className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-teal-400/10 blur-3xl" />
      <div className="container-page relative pt-16 pb-28 sm:pb-12">
        <div className="grid gap-8 lg:grid-cols-[1.3fr_2fr]">
          <div className="max-w-sm">
            <Logo inverted />
            <p className="mt-6 font-display text-2xl leading-snug text-white">
              No student should start learning on an empty stomach.
            </p>
            <ul className="mt-6 grid gap-3 text-sm">
              <li className="flex items-center gap-3">
                <Mail className="size-4 text-teal-300" />
                <a href={`mailto:${contact.email}`} className="hover:text-white">{contact.email}</a>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="size-4 text-teal-300" />
                <a href={contact.phoneHref} className="hover:text-white">{contact.phone}</a>
              </li>
              <li className="flex items-center gap-3">
                <MapPin className="size-4 text-teal-300" /> {contact.address}, India
              </li>
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {groups.map((g) => (
              <div key={g.title}>
                <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-teal-300">{g.title}</h3>
                <ul className="mt-4 grid gap-2.5">
                  {g.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-[0.9375rem] text-teal-100/85 transition-colors hover:text-white">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-4 border-t border-white/10 pt-6 text-sm text-teal-100/70 sm:flex-row sm:items-center sm:justify-between">
          <div><p>© 2026 First Breakfast. Start Small. Prove It. Scale It.</p><p className="mt-1 text-xs text-teal-100/50">Founder photos are from earlier community initiatives. Other photography via Unsplash is placeholder, to be replaced with consented First Breakfast photos.</p></div>
          <ul className="flex gap-5">
            {socials.map((s) => {
              const Icon = socialIcons[s.label];
              return (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="inline-flex items-center gap-2 hover:text-white">
                    <Icon className="size-4" /> {s.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </footer>
  );
}
