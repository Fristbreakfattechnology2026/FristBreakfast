import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/primitives";
import { modelSteps } from "@/lib/site";
import { cn, keepTogether } from "@/lib/utils";
import { Reveal } from "./motion";

/** Photo with consistent rounding + optional caption chip. */
export function Photo({
  src,
  alt,
  caption,
  className,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  priority,
}: {
  src: string;
  alt: string;
  caption?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  return (
    <figure className={cn("relative overflow-hidden rounded-3xl bg-teal-100", className)}>
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} quality={85} className="object-cover" />
      {caption && (
        <figcaption className="absolute inset-x-3 bottom-3 rounded-full bg-white/90 px-3 py-1.5 text-center text-xs font-semibold text-teal-900 backdrop-blur">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

/** Inner-page banner: photo background with brand gradient, text over it. */
export function PageHero({
  eyebrow,
  title,
  lead,
  image,
  children,
  aside,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lead?: React.ReactNode;
  image?: string;
  children?: React.ReactNode;
  /** Optional visual shown beside the text on large screens and below it on mobile. */
  aside?: React.ReactNode;
}) {
  return (
    <section className="relative isolate -mt-[4.25rem] overflow-hidden bg-teal-950 pt-[4.25rem] lg:-mt-20 lg:pt-20">
      {image && <Image src={image} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-50 saturate-[.75] contrast-[.9]" />}
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-teal-950 via-teal-950/85 to-teal-900/55" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-teal-950/60 to-transparent" />
      <div className={cn("container-page pt-12 pb-14 sm:pt-16 sm:pb-18 lg:pt-20 lg:pb-22", aside && "grid items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pt-16 lg:pb-20")}>
        <div>
        <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-teal-200 ring-1 ring-white/15 backdrop-blur">
          <span className="size-1.5 rounded-full bg-sun-400" /> {eyebrow}
        </p>
        <h1 className="t-h1 mt-5 max-w-3xl !text-white">{keepTogether(title)}</h1>
        {lead && <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-teal-100 sm:text-lg">{lead}</p>}
        {children && <div className="mt-8">{children}</div>}
        </div>
        {aside}
      </div>
    </section>
  );
}

export function CtaBand({
  title = "Help a student start the school day full.",
  body = "Whether you run a school, a food business or a company, or want to give your time as a volunteer, there is a place for you in First Breakfast.",
  image = "/images/volunteers-bags.webp",
}: {
  title?: string;
  body?: string;
  image?: string;
}) {
  return (
    <section className="section">
      <div className="container-page">
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-3xl bg-teal-900 px-6 py-12 text-white sm:px-12 sm:py-16 lg:px-16">
            <Image src={image} alt="" fill sizes="(min-width: 1280px) 1200px, 100vw" className="-z-10 object-cover opacity-30" />
            <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-teal-950 via-teal-900/90 to-teal-900/50" />
            <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-end">
              <div>
                <h2 className="t-h2 !text-white">{keepTogether(title)}</h2>
                <p className="mt-4 max-w-xl text-lg text-teal-100">{body}</p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
                <ButtonLink href="/get-involved#partner" variant="accent" size="lg">
                  Partner with us <ArrowRight />
                </ButtonLink>
                <ButtonLink href="/get-involved#volunteer" variant="light" size="lg">
                  Volunteer
                </ButtonLink>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/** Eight-step model. Vertical timeline on phones, 4-column grid on larger screens. */
export function ModelSteps({ limit }: { limit?: number }) {
  const steps = limit ? modelSteps.slice(0, limit) : modelSteps;
  return (
    <ol className="relative grid gap-0 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
      <span aria-hidden className="absolute left-[1.375rem] top-4 bottom-4 w-px bg-gradient-to-b from-teal-400 via-teal-200 to-transparent sm:hidden" />
      {steps.map((s, i) => (
        <Reveal as="li" key={s.title} delay={(i % 4) * 0.06} className="relative flex gap-4 pb-8 sm:block sm:rounded-2xl sm:bg-white sm:p-6 sm:pb-6 sm:shadow-soft sm:ring-1 sm:ring-line">
          <span className="relative z-10 grid size-11 shrink-0 place-items-center rounded-full bg-teal-900 text-base font-extrabold text-white ring-4 ring-canvas sm:ring-0">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className="pt-1.5 sm:pt-5">
            <h3 className="text-lg font-bold text-teal-950">{s.title}</h3>
            <p className="mt-1.5 text-[0.9375rem] leading-relaxed text-ink-soft">{s.body}</p>
          </div>
        </Reveal>
      ))}
    </ol>
  );
}

export function SectionIntro({ eyebrow, title, lead, center, inverted }: { eyebrow: string; title: React.ReactNode; lead?: React.ReactNode; center?: boolean; inverted?: boolean }) {
  return (
    <div className={cn("max-w-2xl", center && "mx-auto text-center")}>
      <Eyebrow className={cn(center && "justify-center", inverted && "!text-teal-300")}>{eyebrow}</Eyebrow>
      <h2 className={cn("t-h2 mt-4", inverted && "!text-white")}>{keepTogether(title)}</h2>
      {lead && <p className={cn("t-lead mt-4", inverted && "!text-teal-100")}>{lead}</p>}
    </div>
  );
}
