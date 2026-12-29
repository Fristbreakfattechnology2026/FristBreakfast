import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, Truck, UsersRound } from "lucide-react";
import { Logo, LogoMark } from "@/components/site/logo";
import { contact } from "@/lib/site";
import photo from "../../../public/images/children-photo.webp";

const points = [
  { icon: ShieldCheck, text: "Password plus an emailed code at every sign in" },
  { icon: UsersRound, text: "Each role sees only what it needs" },
  { icon: Truck, text: "Only confirmed deliveries are counted" },
];

/** Split sign-in layout shared by the live login pages and the demo. */
export function AuthShell({ children, badge }: { children: React.ReactNode; badge?: string }) {
  return (
    <div className="grid min-h-dvh bg-white lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      {/* Form side */}
      <div className="relative flex flex-col px-5 pb-6 pt-5 sm:px-10 sm:pt-7">
        <header className="flex items-center justify-between gap-4">
          <Logo />
          <Link href="/" className="inline-flex h-10 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-ink-soft ring-1 ring-line transition-colors hover:bg-teal-50 hover:text-teal-900">
            <ArrowLeft className="size-4" aria-hidden /> <span className="sm:hidden">Website</span><span className="hidden sm:inline">Back to website</span>
          </Link>
        </header>

        {/* Mobile photo strip */}
        <div className="relative mt-6 h-36 overflow-hidden rounded-3xl lg:hidden">
          <Image src={photo} alt="" fill sizes="100vw" quality={85} placeholder="blur" className="object-cover object-[50%_35%] saturate-[.85] contrast-[.92]" />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-teal-950/70 via-teal-950/10 to-transparent" />
          <p className="absolute inset-x-4 bottom-3 text-sm font-semibold text-white">Breakfast for every child who needs it.</p>
        </div>

        <main className="mx-auto my-auto w-full max-w-[25rem] py-10 lg:py-14">
          {badge && (
            <span className="mb-5 inline-flex items-center gap-1.5 rounded-full bg-sun-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-sun-600 ring-1 ring-sun-200">
              {badge}
            </span>
          )}
          {children}
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-soft">
          <span>© First Breakfast · Tiptur, Karnataka</span>
          <a href={`mailto:${contact.email}`} className="font-semibold text-teal-700 hover:text-teal-900">Need help? {contact.email}</a>
        </footer>
      </div>

      {/* Photo side */}
      <aside className="relative hidden overflow-hidden lg:block" aria-hidden>
        <Image src={photo} alt="" fill sizes="55vw" quality={85} placeholder="blur" priority className="object-cover object-[50%_30%] saturate-[.85] contrast-[.92]" />
        <div className="absolute inset-0 bg-gradient-to-t from-teal-950 via-teal-950/35 to-teal-950/5" />
        <div className="absolute inset-0 bg-gradient-to-r from-teal-950/25 to-transparent" />

        <div className="absolute left-10 top-10 flex items-center gap-3 rounded-2xl bg-white/10 py-2 pl-2 pr-4 ring-1 ring-white/20 backdrop-blur-md">
          <LogoMark className="size-9" inverted />
          <span className="text-sm font-semibold text-white">Operations platform</span>
        </div>

        <div className="absolute inset-x-10 bottom-10 xl:inset-x-14 xl:bottom-14">
          <p className="max-w-lg font-display text-[2.4rem] font-extrabold leading-[1.1] tracking-[-0.02em] text-white xl:text-5xl">
            Which school needs breakfast, and did it arrive?
          </p>
          <p className="mt-4 max-w-md text-[1.05rem] leading-relaxed text-teal-50/90">
            Plan requests, packing and deliveries in one place, with every number verified.
          </p>
          <ul className="mt-8 grid max-w-lg gap-2.5">
            {points.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 text-sm font-medium text-white ring-1 ring-white/15 backdrop-blur-md">
                <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-sun-400 text-teal-950"><Icon className="size-4" /></span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
