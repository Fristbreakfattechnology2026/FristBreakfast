import type { Metadata } from "next";
import { ClipboardCheck, PackageCheck, Truck } from "lucide-react";
import { SectionHeading } from "@/components/ui/primitives";
import { BreakfastIllustration } from "@/components/site/breakfast-illustration";
import { CtaBand, ModelSteps, PageHero } from "@/components/site/blocks";
import { Reveal } from "@/components/site/motion";

export const metadata: Metadata = { title: "Our model" };

export default function OurModelPage() {
  return (
    <>
      <PageHero image="/images/volunteers-packing.webp"
        eyebrow="Our model"
        title="Eight simple steps, done carefully every time."
        lead="Our model is designed to be easy to run, easy to check and easy to repeat in a new neighbourhood."
      />

      <section className="section">
        <div className="container-page">
          <ModelSteps />
        </div>
      </section>

      <section className="section bg-white">
        <div className="container-page grid gap-12 lg:grid-cols-2 lg:items-center lg:gap-20">
          <Reveal className="order-2 lg:order-1">
            <div className="rounded-[2rem] bg-canvas p-8 ring-1 ring-line">
              <BreakfastIllustration />
            </div>
          </Reveal>
          <Reveal delay={0.06} className="order-1 lg:order-2">
            <SectionHeading
              eyebrow="The breakfast package"
              title="One fruit. One nutty bar. One juice."
              lead="Our first package is simple, shelf-stable where possible, and easy for schools to distribute. Packages can change by region as we grow."
            />
            <ul className="mt-8 grid gap-4">
              {[
                { icon: ClipboardCheck, t: "Quality-checked", d: "Quantities, expiry dates, allergens and packaging verified at every packing session." },
                { icon: PackageCheck, t: "Counted honestly", d: "We separately record packages prepared, dispatched and confirmed delivered." },
                { icon: Truck, t: "Delivered before the bell", d: "Schools confirm each delivery so we can track reliability." },
              ].map((x) => (
                <li key={x.t} className="flex gap-4">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-teal-100 text-teal-700">
                    <x.icon className="size-5" />
                  </span>
                  <div>
                    <p className="font-semibold text-teal-950">{x.t}</p>
                    <p className="text-[0.9375rem] text-ink-soft">{x.d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <CtaBand title="Want to bring this model to your school?" body="Tell us a little about your school and we'll arrange a conversation." />
    </>
  );
}
