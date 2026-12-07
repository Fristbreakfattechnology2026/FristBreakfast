import type { Metadata } from "next";
import { Check, MapPin, School, Sprout, Users } from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";
import { CtaBand, PageHero, Photo } from "@/components/site/blocks";
import { Reveal } from "@/components/site/motion";

export const metadata: Metadata = { title: "Our pilot" };

const facts = [
  { icon: MapPin, label: "Initial focus", value: "Bengaluru / South India" },
  { icon: School, label: "Scale", value: "A small number of schools" },
  { icon: Users, label: "Working with", value: "Teachers & local communities" },
  { icon: Sprout, label: "Goal", value: "A sustainable delivery model" },
];

const timeline = [
  { title: "Model & breakfast package designed", body: "Eight-step process and first package agreed.", state: "done" },
  { title: "Conversations with schools", body: "Understanding needs, timings and distribution.", state: "active" },
  { title: "Food partners & volunteers onboarded", body: "Supply agreements, safety checks, packing team.", state: "upcoming" },
  { title: "First pilot deliveries", body: "Recorded, confirmed and reported.", state: "upcoming" },
  { title: "Review & first impact report", body: "Published using verified figures only.", state: "upcoming" },
] as const;

export default function PilotPage() {
  return (
    <>
      <PageHero image="/images/city-view.webp"
        eyebrow="Our pilot"
        title="First Breakfast — Pilot Development"
        lead="We're starting deliberately small so we can get every detail right before growing."
      >
        <Badge tone="sun" className="px-3 py-1.5 text-sm">Pilot preparation underway</Badge>
      </PageHero>

      <section className="section">
        <div className="container-page">
          <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {facts.map((f, i) => (
              <Reveal as="li" key={f.label} delay={i * 0.05}>
                <Card className="h-full p-5 sm:p-6">
                  <f.icon className="size-6 text-teal-500" />
                  <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft">{f.label}</p>
                  <p className="mt-1 font-display text-lg font-bold leading-snug text-teal-950">{f.value}</p>
                </Card>
              </Reveal>
            ))}
          </ul>

          <div className="mt-16 grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
            <div>
              <h2 className="t-h2">Progress so far</h2>
              <ol className="relative mt-8 grid gap-8 border-l-2 border-teal-100 pl-8">
                {timeline.map((t, i) => (
                  <Reveal as="li" key={t.title} delay={i * 0.05} className="relative">
                    <span
                      className={
                        "absolute -left-[2.6rem] top-0.5 grid size-8 place-items-center rounded-full ring-4 ring-canvas " +
                        (t.state === "done" ? "bg-teal-500 text-white" : t.state === "active" ? "bg-sun-400" : "bg-slate-200")
                      }
                    >
                      {t.state === "done" && <Check className="size-4" strokeWidth={3} />}
                      {t.state === "active" && <span className="size-2.5 animate-ping rounded-full bg-white" />}
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className={"font-display text-lg font-bold " + (t.state === "upcoming" ? "text-ink-soft" : "")}>{t.title}</h3>
                      {t.state === "active" && <Badge tone="sun">Now</Badge>}
                    </div>
                    <p className="mt-1 text-ink-soft">{t.body}</p>
                  </Reveal>
                ))}
              </ol>
            </div>
            <Reveal delay={0.08} className="grid content-start gap-4">
              <Photo src="/images/classroom-young.webp" alt="Young students in a classroom" className="aspect-[4/3]" caption="Working with teachers and local communities" />
              <div className="rounded-2xl bg-teal-50 p-5 text-sm text-ink-soft ring-1 ring-teal-100">
                <strong className="text-teal-950">A note on what we publish:</strong> participating school names, dates and student
                numbers will only be shared once they are confirmed and the school has agreed.
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <CtaBand title="Is your school in Bengaluru?" body="We'd love to understand your students' breakfast needs. Request a conversation — there is no commitment." />
    </>
  );
}
