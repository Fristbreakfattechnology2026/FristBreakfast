import type { Metadata } from "next";
import { BookOpen, Clock, School, Sunrise, Users } from "lucide-react";
import { SectionHeading } from "@/components/ui/primitives";
import { CtaBand, PageHero } from "@/components/site/blocks";
import { Reveal } from "@/components/site/motion";

export const metadata: Metadata = { title: "Why breakfast?" };

const sections = [
  {
    icon: Sunrise,
    title: "Why the first meal of the day matters",
    body: "After a night without food, the body and brain need fuel. Breakfast provides energy for the first hours of the school day, when many core lessons take place.",
  },
  {
    icon: Clock,
    title: "How missing breakfast affects the school day",
    body: "Students who arrive hungry may find it harder to concentrate, stay engaged or keep their energy up until lunch. Teachers often notice this before anyone else.",
  },
  {
    icon: BookOpen,
    title: "Why we focus on the breakfast gap",
    body: "Some students leave home very early or travel long distances, and breakfast is easily missed. A simple, reliable breakfast at school can help fill that gap.",
  },
  {
    icon: Users,
    title: "Why communities and schools must be part of it",
    body: "Schools know their students best. Local volunteers and businesses make supply sustainable. Together, the model belongs to the community — not to any one organisation.",
  },
];

export default function WhyBreakfastPage() {
  return (
    <>
      <PageHero image="/images/classroom-girls.webp"
        eyebrow="Why breakfast?"
        title="Learning starts better on a full stomach."
        lead="Here is why we believe breakfast is one of the simplest, most practical ways to support a student's school day."
      />

      <section className="section">
        <div className="container-page grid gap-12 lg:grid-cols-[280px_1fr] lg:gap-20">
          <aside className="hidden lg:block">
            <nav aria-label="On this page" className="sticky top-28 grid gap-1 border-l border-line">
              {sections.map((s, i) => (
                <a key={s.title} href={`#s${i}`} className="-ml-px border-l-2 border-transparent py-2 pl-4 text-sm text-ink-soft hover:border-teal-400 hover:text-teal-900">
                  {s.title}
                </a>
              ))}
            </nav>
          </aside>

          <div className="grid gap-6 sm:gap-8">
            {sections.map((s, i) => (
              <Reveal key={s.title}>
                <article id={`s${i}`} className="scroll-mt-28 rounded-3xl bg-white p-6 ring-1 ring-line sm:p-10">
                  <div className="flex items-center gap-4">
                    <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-teal-100 text-teal-700">
                      <s.icon className="size-6" />
                    </span>
                    <span className="font-display text-sm font-bold text-teal-400">0{i + 1}</span>
                  </div>
                  <h2 className="t-h3 mt-5">{s.title}</h2>
                  <p className="mt-3 text-lg leading-relaxed text-ink-soft">{s.body}</p>
                </article>
              </Reveal>
            ))}

            <div className="rounded-3xl border border-dashed border-teal-300 bg-teal-50 p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <School className="size-5 text-teal-600" />
                <h2 className="font-display text-lg font-bold">Sources &amp; research</h2>
              </div>
              <p className="mt-2 text-sm text-ink-soft">
                Every nutritional or educational claim published on this page will be backed by credible, cited research. Citations
                are being compiled and will be listed here before launch.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="pb-4">
        <div className="container-page">
          <SectionHeading
            align="center"
            eyebrow="Our approach"
            title="Simple food. Reliable delivery. Honest numbers."
            lead="One fruit, one nutty bar and one juice to start — chosen with schools, checked by volunteers, and recorded every time."
          />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
