import type { Metadata } from "next";
import Image from "next/image";
import { Eye, HeartHandshake, Leaf, Scale, ShieldCheck, Users } from "lucide-react";
import { Card, SectionHeading } from "@/components/ui/primitives";
import { CtaBand, PageHero } from "@/components/site/blocks";
import { Reveal } from "@/components/site/motion";
import TimelineBlock01 from "@/components/ui/timeline-01";
import type { TimelineItem } from "@/components/ui/timeline-01-utils/timeline";

export const metadata: Metadata = { title: "About us" };

const values = [
  { icon: HeartHandshake, title: "Dignity first", body: "Breakfast is offered with respect. We never single out individual children." },
  { icon: Eye, title: "Transparency", body: "We publish verified numbers and explain how every figure is counted." },
  { icon: Users, title: "Powered by community", body: "Schools, volunteers and partners shape the work alongside us." },
  { icon: ShieldCheck, title: "Safety & care", body: "Food safety, safeguarding and privacy are designed in from day one." },
  { icon: Scale, title: "Responsible growth", body: "We expand only when the model is proven and sustainable." },
  { icon: Leaf, title: "Low waste", body: "We plan quantities carefully and record wastage so we can reduce it." },
];

/** The founder's story, in their own words, told as a timeline. */
const founderStory: TimelineItem[] = [
  {
    date: "2018",
    title: "Showing up for communities",
    description:
      "Over the years, through my involvement in community and social initiatives, I have had the opportunity to interact with people from different backgrounds and understand some of the everyday challenges families face.",
    tagsLabel: "Social initiatives I have been part of",
    tags: [
      "Food donation drives",
      "Plantation drives",
      "Sanitary pad distribution and awareness for young students in government schools",
      "CSR activities",
    ],
    image: "/images/founder/sharing-food.webp",
    imageAlt: "The founder sharing a meal packet with a child",
    caption: "From the founder's earlier community work (2018 to 2019), before First Breakfast.",
  },
  {
    date: "The gap",
    title: "Children arriving at school hungry",
    description: [
      "My journey towards starting First Breakfast began with a simple observation that stayed with me: many children go to school without having breakfast.",
      "While learning more about schools and student nutrition in India, I came across a recurring gap: children arriving at school hungry, often having to wait until the afternoon for their next meal.",
    ],
  },
  {
    date: "The question",
    title: "Something we often take for granted",
    quote: true,
    description:
      "How can a child concentrate, participate and learn when they have started the day on an empty stomach?",
  },
  {
    date: "The idea",
    title: "That is how First Breakfast began",
    description: [
      "India has made important progress in providing school meals, but breakfast remains an important part of the day that deserves greater attention. I began exploring how this gap could be addressed in a practical, consistent and sustainable way.",
      "I don't see First Breakfast as simply an initiative to distribute food. I want to build a reliable system that brings together schools, companies, food partners and volunteers to help make breakfast accessible to students who need it.",
    ],
    image: "/images/founder/food-packing.webp",
    imageAlt: "Preparing food packets with fellow volunteers",
    caption: "Packing food with volunteers during the founder's earlier community work.",
  },
  {
    date: "Now",
    title: "Starting small in Tiptur, Karnataka",
    description: [
      "We are starting small, with a focused pilot in Tiptur, Karnataka. Our first priority is to understand the needs of schools, build trust with communities, test a practical delivery model and measure what we do. Every step should help us learn, improve and build something that can grow responsibly.",
      "I believe meaningful change doesn't always begin with a large organisation or a big budget. Sometimes, it starts with one person deciding to take responsibility and a community coming together around a shared purpose.",
    ],
  },
];

// Shown at their natural shape (no cropping), so every face stays in frame.
const journey = [
  { src: "/images/founder/volunteer-group.webp", alt: "A large group of volunteers after a community event", w: 1600, h: 1066 },
  { src: "/images/founder/sharing-food.webp", alt: "Sharing a meal packet with a child", w: 2000, h: 1500 },
  { src: "/images/founder/children-home.webp", alt: "Visiting children at a care home", w: 2000, h: 1500 },
  { src: "/images/founder/supply-drive.webp", alt: "Supplies collected during a donation drive", w: 2000, h: 1500 },
  { src: "/images/founder/christmas-celebration.webp", alt: "A Christmas celebration with children and volunteers", w: 2000, h: 1500 },
  { src: "/images/founder/food-packing.webp", alt: "Preparing food packets with fellow volunteers", w: 2000, h: 1500 },
  { src: "/images/founder/supplies-truck.webp", alt: "A truck loaded with donated supplies", w: 1500, h: 2000 },
  { src: "/images/founder/team-outing.webp", alt: "Volunteers gathered for a community initiative", w: 2000, h: 1500 },
];

export default function AboutPage() {
  return (
    <>
      <PageHero image="/images/founder/volunteer-group.webp"
        eyebrow="About us"
        title="A simple belief. A bigger purpose."
        lead="Every child deserves the chance to start their day with a good breakfast."
      />

      {/* ───────── FOUNDER'S STORY ───────── */}
      <div className="pt-12 sm:pt-14 lg:pt-20">
        <TimelineBlock01
          badge="Founder's story"
          title="How First Breakfast began"
          lead="From years of community work to a breakfast pilot in Tiptur, in the founder's own words."
          items={founderStory}
          footer={
            <div className="rounded-3xl bg-teal-900 p-6 text-white sm:p-8 lg:p-10">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-300">My vision is simple</p>
              <p className="mt-3 max-w-3xl text-xl font-bold leading-snug sm:text-2xl lg:text-3xl">To help ensure that no student has to begin learning on an empty stomach.</p>
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-5">
                <p className="font-semibold text-teal-100">Founder, First Breakfast</p>
                <span className="rounded-full bg-sun-400 px-3 py-1 text-sm font-bold text-teal-950">Start Small. Prove It. Scale It.</span>
              </div>
            </div>
          }
        />
      </div>

      {/* ───────── JOURNEY GALLERY ───────── */}
      <section className="section bg-white">
        <div className="container-page">
          <SectionHeading eyebrow="Before First Breakfast" title="Years of showing up for communities" />
          <p className="mt-4 max-w-2xl text-ink-soft">
            Food drives, donation collections and time spent with children: the community work that shaped the idea behind First Breakfast.
          </p>
          <ul className="mt-8 columns-1 gap-3 sm:columns-2 sm:gap-4 lg:columns-3">
            {journey.map((j, i) => (
              <Reveal as="li" key={j.src} delay={(i % 3) * 0.05} className="mb-3 break-inside-avoid sm:mb-4">
                <Image
                  src={j.src}
                  alt={j.alt}
                  width={j.w}
                  height={j.h}
                  quality={85}
                  sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                  className="h-auto w-full rounded-2xl bg-teal-100"
                />
              </Reveal>
            ))}
          </ul>
          <p className="mt-4 text-xs text-ink-soft">Photos from the founder&apos;s earlier social initiatives (2018 to 2019). They are not First Breakfast deliveries.</p>
        </div>
      </section>

      <section className="section">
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

          <SectionHeading className="mt-8" eyebrow="Our values" title="What guides every decision" />
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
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

      <section className="section bg-white">
        <div className="container-page max-w-4xl">
          <SectionHeading eyebrow="Our commitment" title="Responsible and transparent operations" align="center" />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {[
              "We collect figures for each school as a whole, never individual student profiles.",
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
