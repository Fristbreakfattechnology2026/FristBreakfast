import type { Metadata } from "next";
import { CheckCircle2, Hourglass, PackageCheck, Send, Truck } from "lucide-react";
import { SectionHeading } from "@/components/ui/primitives";
import { CtaBand, PageHero } from "@/components/site/blocks";
import { Reveal } from "@/components/site/motion";
import { impactMetrics } from "@/lib/site";

export const metadata: Metadata = { title: "Impact & transparency" };

export default function ImpactPage() {
  return (
    <>
      <PageHero image="/images/classroom-desks.webp"
        eyebrow="Impact & transparency"
        title="Honest numbers, or no numbers at all."
        lead="We only show figures drawn from verified operational records. No estimates, no projections, no fake counters."
      />

      <section className="section !pt-10 sm:!pt-14">
        <div className="container-page">
          <Reveal>
            <div className="flex flex-col gap-4 rounded-3xl bg-sun-50 p-6 ring-1 ring-sun-200 sm:flex-row sm:items-center sm:p-8">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-sun-400 text-teal-950">
                <Hourglass className="size-7" />
              </span>
              <div>
                <p className="font-display text-xl font-bold text-teal-950 sm:text-2xl">Pilot preparation underway.</p>
                <p className="mt-1 text-ink-soft">Impact reporting will begin once delivery operations commence.</p>
              </div>
            </div>
          </Reveal>

          <SectionHeading className="mt-8" eyebrow="What we will report" title="Nine metrics, each with a clear definition" />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4">
            {impactMetrics.map((m, i) => (
              <Reveal as="li" key={m.label} delay={(i % 3) * 0.05}>
                <div className="h-full rounded-2xl bg-white p-6 ring-1 ring-line">
                  <div className="flex items-start justify-between gap-4">
                    <p className="font-display text-lg font-bold text-teal-950">{m.label}</p>
                    <span className="inline-flex shrink-0 rounded-full bg-teal-50 px-2.5 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-teal-700 ring-1 ring-teal-100">Coming soon</span>
                  </div>
                  <p className="mt-2 text-sm text-ink-soft">{m.note}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page">
          <SectionHeading
            eyebrow="How we count"
            title="A planned breakfast is never a delivered breakfast"
            lead="Every package moves through four stages. Only the last one counts towards our public figures."
          />
          <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
            {[
              { icon: PackageCheck, t: "Prepared", d: "Packed and quality checked by volunteers." },
              { icon: Send, t: "Dispatched", d: "Left our packing point for the school." },
              { icon: Truck, t: "Delivered", d: "Arrived at the school." },
              { icon: CheckCircle2, t: "Confirmed", d: "School confirms the quantity received.", highlight: true },
            ].map((s, i) => (
              <li
                key={s.t}
                className={"relative rounded-2xl p-6 ring-1 " + (s.highlight ? "bg-teal-900 text-white ring-teal-900" : "bg-canvas ring-line")}
              >
                <span className={"text-xs font-semibold " + (s.highlight ? "text-teal-300" : "text-teal-500")}>Stage {i + 1}</span>
                <s.icon className={"mt-3 size-7 " + (s.highlight ? "text-sun-300" : "text-teal-600")} />
                <p className={"mt-3 font-display text-xl font-bold " + (s.highlight ? "text-white" : "text-teal-950")}>{s.t}</p>
                <p className={"mt-1 text-sm " + (s.highlight ? "text-teal-100" : "text-ink-soft")}>{s.d}</p>
                {s.highlight && <span className="mt-4 inline-block rounded-full bg-sun-400 px-3 py-1 text-xs font-bold text-teal-950">Counted publicly</span>}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
