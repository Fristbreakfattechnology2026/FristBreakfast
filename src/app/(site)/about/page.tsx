import type { Metadata } from "next";
import { Eye, HeartHandshake, Leaf, Scale, ShieldCheck, Users } from "lucide-react";
import { Card, SectionHeading } from "@/components/ui/primitives";
import { CtaBand, PageHero, Photo } from "@/components/site/blocks";
import { Reveal } from "@/components/site/motion";

export const metadata: Metadata = { title: "About us" };

const values = [
  { icon: HeartHandshake, title: "Dignity first", body: "Breakfast is offered with respect. We never single out individual children." },
  { icon: Eye, title: "Transparency", body: "We publish verified numbers and explain how every figure is counted." },
  { icon: Users, title: "Community-powered", body: "Schools, volunteers and partners shape the work alongside us." },
  { icon: ShieldCheck, title: "Safety & care", body: "Food safety, safeguarding and privacy are designed in from day one." },
  { icon: Scale, title: "Responsible growth", body: "We expand only when the model is proven and sustainable." },
  { icon: Leaf, title: "Low waste", body: "We plan quantities carefully and record wastage so we can reduce it." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero image="/images/children-ground.webp"
        eyebrow="About us"
        title="A simple idea, started by people who show up."
        lead="First Breakfast grew out of years of community service — and one recurring observation: too many students arrive at school hungry."
      />

      <section className="section">
        <div className="container-page grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <Reveal className="grid grid-cols-5 gap-3 sm:gap-4">
            <Photo src="/images/children-ground.webp" alt="Students sitting together in a school courtyard" className="col-span-3 aspect-[3/4]" sizes="30vw" />
            <div className="col-span-2 grid gap-3 sm:gap-4">
              <Photo src="/images/volunteers-bags.webp" alt="Volunteers packing" className="aspect-square" sizes="20vw" />
              <Photo src="/images/fruit-plate.webp" alt="Fresh breakfast fruit" className="aspect-square" sizes="20vw" />
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <SectionHeading eyebrow="Founder story" title="Why First Breakfast was started" />
            <div className="mt-6 grid gap-4 text-ink-soft">
              <p>
                Through community-service work with schools around Bengaluru, our founder kept hearing the same thing from
                teachers: some students simply could not concentrate in the first hours of the day because they had not eaten.
              </p>
              <p>
                Rather than launch something large, we chose to start with a small pilot — a few schools, one simple breakfast
                package, careful records — and prove that a community-powered model can work reliably.
              </p>
              <p className="rounded-2xl border-l-4 border-sun-400 bg-sun-50 p-4 font-display text-lg text-teal-950">
                “The goal isn&apos;t to build the biggest programme. It&apos;s to make sure the breakfasts actually arrive.”
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page">
          <div className="grid gap-4 md:grid-cols-2 md:gap-5">
            <Reveal>
              <Card className="h-full bg-teal-900 p-8 text-white ring-0 sm:p-10">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-300">Mission</p>
                <p className="mt-4 font-display text-2xl leading-snug sm:text-3xl">No student should start learning on an empty stomach.</p>
              </Card>
            </Reveal>
            <Reveal delay={0.06}>
              <Card className="h-full p-8 sm:p-10">
                <p className="t-eyebrow">Vision</p>
                <p className="mt-4 font-display text-2xl leading-snug text-teal-950 sm:text-3xl">
                  A trusted breakfast model that any community can adopt, city by city.
                </p>
              </Card>
            </Reveal>
          </div>

          <SectionHeading className="mt-20" eyebrow="Our values" title="What guides every decision" />
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {values.map((v, i) => (
              <Reveal as="li" key={v.title} delay={(i % 3) * 0.06}>
                <div className="flex h-full gap-4 rounded-2xl bg-canvas p-6 ring-1 ring-line">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-teal-600 ring-1 ring-line">
                    <v.icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold">{v.title}</h3>
                    <p className="mt-1 text-[0.9375rem] text-ink-soft">{v.body}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section">
        <div className="container-page max-w-4xl">
          <SectionHeading eyebrow="Our commitment" title="Responsible and transparent operations" align="center" />
          <ul className="mt-10 grid gap-3 sm:grid-cols-2">
            {[
              "We collect school-level figures only — never individual student profiles.",
              "We count a breakfast only after the school confirms delivery.",
              "We publish how costs and reach are calculated.",
              "We make no claims about registration or tax benefits until confirmed.",
            ].map((t) => (
              <li key={t} className="flex gap-3 rounded-2xl bg-white p-5 ring-1 ring-line">
                <ShieldCheck className="mt-0.5 size-5 shrink-0 text-teal-500" />
                <span className="text-teal-950">{t}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
