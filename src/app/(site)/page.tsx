import Image from "next/image";
import { cn } from "@/lib/utils";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BatteryCharging,
  Brain,
  CheckCircle2,
  ChevronDown,
  GraduationCap,
  HandHeart,
  Leaf,
  MapPin,
  Package,
  ShieldCheck,
  Sprout,
  Truck,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { CtaBand, ModelSteps, Photo, SectionIntro } from "@/components/site/blocks";
import { Reveal } from "@/components/site/motion";
import { audiences, breakfastItems, faqs, impactMetrics, stories } from "@/lib/site";

const principles = ["Start Small", "Prove It", "Scale It", "Verified impact only", "School totals only, never child profiles", "Powered by community", "Transparent costs"];

const packageRules = [
  { icon: Leaf, title: "Nutritious", body: "Fruit, slow energy and hydration in every bag." },
  { icon: Truck, title: "Easy to distribute", body: "Ready to hand out at the gate. No cooking, no plates." },
  { icon: Package, title: "Safe to store", body: "Sealed items with expiry dates checked at packing." },
];

const whyCards = [
  { icon: Brain, title: "Ready to focus", body: "A first meal helps students settle in and pay attention from the very first lesson." },
  { icon: BatteryCharging, title: "Energy for the morning", body: "Many students travel far or leave home early. Breakfast fuels the hours before lunch." },
  { icon: GraduationCap, title: "A better school day", body: "When hunger isn't the first thing on a child's mind, learning has room to happen." },
];

export default function HomePage() {
  return (
    <>
      {/* ───────── HERO: full-bleed photo banner ───────── */}
      <section className="relative isolate -mt-[4.25rem] overflow-hidden bg-teal-950 pt-[4.25rem] lg:-mt-20 lg:pt-20">
        <Image src="/images/children-photo.webp" alt="Smiling school students in uniform" fill priority sizes="100vw" className="-z-10 object-cover object-[60%_30%] saturate-[.85] contrast-[.92]" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-teal-950 via-teal-950/80 to-teal-950/30 lg:bg-gradient-to-r lg:from-teal-950 lg:via-teal-950/85 lg:to-teal-950/10" />
        <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-teal-950/80 to-transparent" />
        <div className="container-page grid min-h-[min(calc(100svh-4.25rem),46rem)] content-end gap-8 pt-20 pb-10 sm:pt-48 sm:pb-12 lg:min-h-[44rem] lg:grid-cols-[1.15fr_0.85fr] lg:content-center lg:items-end lg:py-24">
          <div>
            <h1 className="t-display max-w-2xl !text-white">
              No student should start learning on an <span className="text-sun-300">empty stomach.</span>
            </h1>
            <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-teal-50/90 sm:text-lg">
              First Breakfast is a community driven student nutrition initiative. We bring together schools, volunteers, food partners and
              businesses to build a reliable, measurable breakfast model.
            </p>
            <div className="mt-7 grid grid-cols-2 gap-3 sm:mt-8 sm:flex sm:flex-wrap">
              <ButtonLink href="/get-involved#partner" size="lg" variant="accent" className="px-4 sm:px-7">
                Partner <span className="hidden sm:inline">with us</span> <ArrowRight />
              </ButtonLink>
              <ButtonLink href="/get-involved#volunteer" size="lg" variant="light" className="px-4 sm:px-7">
                Volunteer <span className="hidden sm:inline">with us</span>
              </ButtonLink>
              <ButtonLink href="/about" size="lg" variant="ghost" className="col-span-2 h-11 text-white hover:bg-white/10 sm:h-14">
                Explore our mission <ArrowUpRight />
              </ButtonLink>
            </div>
          </div>

          {/* Floating package card */}
          <div className="hidden justify-self-end lg:block">
            <div className="w-80 rounded-3xl bg-white/95 p-5 shadow-lift backdrop-blur">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-teal-600">Our first breakfast package</p>
              <ul className="mt-4 grid gap-3">
                {breakfastItems.map((b) => (
                  <li key={b.name} className="flex items-center gap-3">
                    <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-teal-50">
                      <Image src={b.image} alt="" fill sizes="48px" className="object-cover" />
                    </span>
                    <span className="font-bold text-teal-950">{b.name}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex items-center gap-2 border-t border-line pt-4 text-sm font-semibold text-teal-800">
                <ShieldCheck className="size-4 text-teal-500" /> Quality checked, every time
              </p>
            </div>
          </div>
        </div>

        {/* Trust strip */}
        <div className="border-t border-white/10 bg-teal-950/70 backdrop-blur">
          <ul className="container-page grid grid-cols-2 gap-x-4 gap-y-2.5 py-4 text-[0.8125rem] leading-snug text-teal-100 sm:gap-x-6 sm:py-5 sm:text-sm md:grid-cols-4">
            {["Verified figures only", "School totals only", "Every delivery confirmed", "Transparent costs"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <CheckCircle2 className="size-4 shrink-0 text-sun-300" /> {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── PRINCIPLES MARQUEE ───────── */}
      <div className="border-b border-line bg-white py-4" aria-label="Our principles">
        <div className="flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
          <ul className="flex shrink-0 animate-marquee items-center gap-8 pr-10 motion-reduce:animate-none">
            {[...principles, ...principles].map((p, i) => (
              <li key={i} className="flex items-center gap-8 whitespace-nowrap text-base font-bold tracking-tight text-teal-900" aria-hidden={i >= principles.length}>
                {p}
                <span className="size-1.5 rounded-full bg-sun-400" />
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ───────── PROBLEM ───────── */}
      <section className="section">
        <div className="container-page grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-12">
          <Reveal className="relative">
            <Photo src="/images/classroom-girls.webp" alt="Two students writing at a classroom desk" className="aspect-[4/3] lg:aspect-[5/4]" />
            <div className="absolute -bottom-6 right-4 max-w-[15rem] rounded-2xl bg-white p-4 shadow-lift ring-1 ring-line sm:right-6">
              <p className="text-sm font-bold text-teal-950">The first hour matters</p>
              <p className="mt-1 text-xs text-ink-soft">Core lessons often happen before many students have eaten.</p>
            </div>
          </Reveal>
          <div>
            <SectionIntro
              eyebrow="The problem"
              title="Why breakfast matters"
              lead="For many students, the school day begins before breakfast does. We want to close that breakfast gap carefully, with schools and communities."
            />
            <ul className="mt-8 grid gap-3">
              {whyCards.map((c, i) => (
                <Reveal as="li" key={c.title} delay={i * 0.06}>
                  <div className="flex gap-4 rounded-2xl bg-white p-5 ring-1 ring-line">
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-teal-100 text-teal-700"><c.icon className="size-5" /></span>
                    <div>
                      <h3 className="text-lg font-bold">{c.title}</h3>
                      <p className="mt-1 text-[0.9375rem] text-ink-soft">{c.body}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </ul>
            <Link href="/why-breakfast" className="mt-6 inline-flex items-center gap-2 font-semibold text-teal-700 hover:text-teal-900">
              Read why we focus on breakfast <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ───────── WHAT'S IN A BREAKFAST ───────── */}
      <section className="section bg-white">
        <div className="container-page grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
          {/* Story + design rules */}
          <div className="lg:col-span-5">
            <SectionIntro eyebrow="What's in a breakfast" title="Simple food, chosen with schools" lead="Our first package is deliberately simple: three items a student can eat on the way into class." />
            <ul className="mt-7 grid gap-3">
              {packageRules.map((r) => (
                <li key={r.title} className="flex items-start gap-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700 ring-1 ring-teal-100">
                    <r.icon className="size-5" />
                  </span>
                  <span>
                    <span className="block font-semibold text-teal-950">{r.title}</span>
                    <span className="block text-sm text-ink-soft">{r.body}</span>
                  </span>
                </li>
              ))}
            </ul>
            <Reveal className="relative mt-8 hidden overflow-hidden rounded-3xl sm:block">
              <div className="relative aspect-[16/9]">
                <Image src="/images/volunteers-bags.webp" alt="Volunteers packing breakfast bags" fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
              </div>
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-teal-950/70 via-transparent to-transparent" />
              <p className="absolute bottom-4 left-4 right-4 text-sm font-semibold text-white">Every bag is packed and quality checked by volunteers before it leaves.</p>
            </Reveal>
          </div>

          {/* The package, itemised */}
          <Reveal delay={0.08} className="lg:col-span-7">
            <div className="relative isolate">
              <div aria-hidden className="absolute -inset-3 -z-10 rounded-[2rem] bg-gradient-to-br from-sun-100 via-teal-50 to-teal-100 sm:-inset-5" />
              <div className="overflow-hidden rounded-3xl bg-white shadow-xl shadow-teal-900/10 ring-1 ring-line">
                <div className="flex items-center justify-between gap-4 border-b border-line bg-teal-950 px-5 py-4 text-white sm:px-7">
                  <div>
                    <p className="text-[0.7rem] font-semibold uppercase tracking-[0.16em] text-teal-300">The First Breakfast package</p>
                    <p className="mt-0.5 font-bold">1 bag · 1 student · every school morning</p>
                  </div>
                  <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-sun-400 px-3 py-1 text-xs font-bold text-teal-950 sm:inline-flex">
                    <ShieldCheck className="size-3.5" /> Quality checked
                  </span>
                </div>

                <ol className="divide-y divide-line">
                  {breakfastItems.map((b, i) => (
                    <li key={b.name} className="group flex items-center gap-4 px-5 py-4 sm:gap-5 sm:px-7 sm:py-5">
                      <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl ring-1 ring-line sm:size-24">
                        <Image src={b.image} alt={b.name} fill sizes="96px" className="object-cover transition-transform duration-500 group-hover:scale-110" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="text-xs font-bold tabular-nums text-teal-500">0{i + 1}</span>
                          <h3 className="text-lg font-bold text-teal-950 sm:text-xl">{b.name}</h3>
                        </div>
                        <p className="mt-1 text-sm leading-relaxed text-ink-soft sm:text-[0.95rem]">{b.body}</p>
                        <span className="mt-2 inline-flex rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700 ring-1 ring-teal-100">{b.tag}</span>
                      </div>
                    </li>
                  ))}
                </ol>

                <div className="flex items-center gap-4 bg-canvas px-5 py-4 sm:px-7">
                  <div className="flex -space-x-3">
                    {breakfastItems.map((b) => (
                      <span key={b.name} className="relative size-9 overflow-hidden rounded-full ring-2 ring-white">
                        <Image src={b.image} alt="" fill sizes="36px" className="object-cover" />
                      </span>
                    ))}
                  </div>
                  <p className="text-sm text-ink-soft">
                    <strong className="text-teal-950">= One breakfast.</strong> Menus are agreed with each school and can vary by region.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────── MISSION BENTO ───────── */}
      <section className="section">
        <div className="container-page grid gap-4 lg:grid-cols-12 lg:gap-5">
          <Reveal className="lg:col-span-7">
            <div className="relative isolate h-full overflow-hidden rounded-3xl bg-teal-900 p-7 text-white sm:p-10">
              <Image src="/images/children-group.webp" alt="" fill sizes="(min-width: 1024px) 58vw, 100vw" className="-z-10 object-cover opacity-25 grayscale" />
              <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-br from-teal-900 via-teal-900/90 to-teal-950/70" />
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-teal-300">Our mission</p>
              <p className="mt-3 text-2xl font-bold leading-snug tracking-tight sm:text-[2rem]">No student should start learning on an empty stomach.</p>
              <p className="mt-8 text-xs font-bold uppercase tracking-[0.16em] text-teal-300">Our vision</p>
              <p className="mt-3 max-w-lg text-teal-100">A reliable breakfast model, powered by the community, that schools can trust, proven in a few schools first, then grown responsibly across cities.</p>
              <ButtonLink href="/about" variant="light" className="mt-8">Our story <ArrowRight /></ButtonLink>
            </div>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 lg:gap-5">
            <Reveal delay={0.06}>
              <Photo src="/images/volunteers-packing.webp" alt="Volunteers packing food bags" className="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-56" sizes="(min-width: 1024px) 40vw, 50vw" caption="Volunteers at a packing session" />
            </Reveal>
            <Reveal delay={0.1}>
              <Card className="flex h-full flex-col justify-center bg-sun-50 p-7 ring-sun-200">
                <Sprout className="size-7 text-sun-600" />
                <p className="mt-4 text-xl font-bold text-teal-950">Start Small. Prove It. Scale It.</p>
                <p className="mt-2 text-ink-soft">We would rather do a little very well than a lot carelessly.</p>
              </Card>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ───────── HOW IT WORKS ───────── */}
      <section className="section bg-white">
        <div className="container-page">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionIntro eyebrow="How First Breakfast works" title="From a school's need to a student's breakfast" />
            <ButtonLink href="/our-model" variant="secondary" className="self-start sm:self-auto">See all 8 steps <ArrowRight /></ButtonLink>
          </div>
          <div className="mt-8 sm:mt-8"><ModelSteps limit={4} /></div>
        </div>
      </section>

      {/* ───────── PILOT ───────── */}
      <section className="section">
        <div className="container-page">
          <div className="relative isolate overflow-hidden rounded-3xl bg-teal-950">
            <Image src="/images/city-view.webp" alt="" fill sizes="(min-width: 1280px) 1200px, 100vw" className="-z-10 object-cover opacity-40" />
            <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-teal-950 via-teal-950/80 to-teal-950/40 lg:bg-gradient-to-r" />
            <div className="grid gap-8 p-7 sm:p-10 lg:grid-cols-2 lg:items-center lg:p-14">
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-teal-300"><MapPin className="size-4" /> Tiptur · Karnataka</p>
                <h2 className="t-h2 mt-4 !text-white">Our pilot starts with a small number of schools</h2>
                <p className="mt-4 max-w-lg text-teal-100">We are working with teachers and local communities to develop a sustainable breakfast delivery model before growing further.</p>
                <ButtonLink href="/pilot" variant="accent" className="mt-8">Follow the pilot <ArrowRight /></ButtonLink>
              </div>
              <ol className="grid gap-3">
                {[
                  { t: "Model & package designed", s: "done" },
                  { t: "School conversations", s: "now" },
                  { t: "Supplier & volunteer onboarding", s: "next" },
                  { t: "First deliveries & first report", s: "next" },
                ].map((step, i) => (
                  <li key={step.t} className="flex items-center gap-4 rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur">
                    <span className={step.s === "done" ? "grid size-9 place-items-center rounded-full bg-teal-400 text-teal-950" : step.s === "now" ? "grid size-9 place-items-center rounded-full bg-sun-400 text-sm font-extrabold text-teal-950" : "grid size-9 place-items-center rounded-full bg-white/10 text-sm font-bold text-teal-200"}>
                      {step.s === "done" ? <CheckCircle2 className="size-5" /> : i + 1}
                    </span>
                    <span className="font-semibold text-white">{step.t}</span>
                    {step.s === "now" && <span className="ml-auto rounded-full bg-sun-400 px-2.5 py-0.5 text-xs font-bold text-teal-950">Now</span>}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── GET INVOLVED (thumbnail cards) ───────── */}
      <section className="section bg-white">
        <div className="container-page">
          <SectionIntro eyebrow="Get involved" title="Many hands make a breakfast" lead="First Breakfast works because different people bring different strengths. Find the role that fits you." />
          <div className="-mx-5 mt-8 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-3 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-6 lg:gap-5 [&::-webkit-scrollbar]:hidden">
            {audiences.map((a, i) => (
              <Reveal key={a.id} delay={i * 0.05} className={cn("w-[82%] shrink-0 snap-start sm:w-auto", i < 2 ? "lg:col-span-3" : "lg:col-span-2")}>
                <Link href={`/get-involved#${a.id}`} className="group relative isolate flex h-full min-h-72 flex-col justify-end overflow-hidden rounded-3xl bg-teal-900 p-6 text-white sm:min-h-80">
                  <Image src={a.image} alt="" fill sizes="(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw" className="-z-10 object-cover transition-transform duration-700 group-hover:scale-105" />
                  <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-teal-950 via-teal-950/60 to-transparent" />
                  <h3 className="text-2xl font-bold !text-white">{a.title}</h3>
                  <p className="mt-2 max-w-sm text-sm text-teal-100">{a.body}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-sun-300">
                    {a.cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── IMPACT ───────── */}
      <section className="section bg-teal-950 bg-gradient-to-r from-teal-950 via-teal-900/90 to-teal-900/50">
        <div className="container-page grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-12">
          <div>
            <SectionIntro inverted eyebrow="Our impact" title="We only publish what we can verify" />
            <div className="mt-8 flex gap-4 rounded-2xl bg-sun-400/10 p-5 ring-1 ring-sun-400/30">
              <HandHeart className="mt-0.5 size-6 shrink-0 text-sun-300" />
              <p className="text-teal-50"><strong className="text-white">Pilot preparation underway.</strong> Impact reporting will begin once delivery operations commence.</p>
            </div>
            <Link href="/impact" className="mt-6 inline-flex items-center gap-2 font-semibold text-teal-300 hover:text-white">How we measure impact <ArrowRight className="size-4" /></Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {impactMetrics.slice(0, 6).map((m) => (
              <li key={m.label} className="rounded-2xl border border-dashed border-white/20 bg-white/5 p-4 backdrop-blur-sm sm:p-5">
                <p className="inline-flex rounded-full bg-teal-400/15 px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-teal-300 ring-1 ring-teal-400/25">Coming soon</p>
                <p className="mt-2 text-sm font-semibold text-white">{m.label}</p>
                <p className="mt-1 hidden text-xs text-teal-200 sm:block">{m.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── STORIES ───────── */}
      <section className="section bg-white">
        <div className="container-page">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionIntro eyebrow="From the field" title="Stories from the pilot" />
            <ButtonLink href="/stories" variant="secondary" className="self-start sm:self-auto">All stories <ArrowRight /></ButtonLink>
          </div>
          <ul className="-mx-5 mt-8 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-3 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden">
            {stories.map((s, i) => (
              <Reveal as="li" key={s.slug} delay={i * 0.06} className="w-[85%] shrink-0 snap-start md:w-auto">
                <Link href={`/stories/${s.slug}`} className="group block h-full">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-teal-50">
                    <Image src={s.image} alt="" fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-teal-900">{s.tag}</span>
                  </div>
                  <p className="mt-4 text-xs font-semibold text-ink-soft">{s.read}</p>
                  <h3 className="mt-1 text-lg font-bold leading-snug group-hover:text-teal-700">{s.title}</h3>
                  <p className="mt-2 text-[0.9375rem] text-ink-soft">{s.excerpt}</p>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* ───────── FAQ ───────── */}
      <section className="section">
        <div className="container-page grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
          <div>
            <SectionIntro eyebrow="Questions" title="Frequently asked" lead="Can't find what you're looking for? We're happy to talk." />
            <ButtonLink href="/contact" variant="secondary" className="mt-8">Contact us <ArrowRight /></ButtonLink>
          </div>
          <div className="grid gap-3">
            {faqs.map((f) => (
              <details key={f.q} className="group rounded-2xl bg-white ring-1 ring-line open:shadow-soft">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-5 font-bold text-teal-950 [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="grid size-8 shrink-0 place-items-center rounded-full bg-teal-50 text-teal-700 transition-transform group-open:rotate-180"><ChevronDown className="size-4" /></span>
                </summary>
                <p className="px-5 pb-5 text-ink-soft">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
