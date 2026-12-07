import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CtaBand, PageHero } from "@/components/site/blocks";
import { Reveal } from "@/components/site/motion";
import { stories } from "@/lib/site";

export const metadata: Metadata = { title: "Stories" };

export default function StoriesPage() {
  const [lead, ...rest] = stories;
  return (
    <>
      <PageHero image="/images/volunteers-bags.webp" eyebrow="Stories" title="Notes from the pilot." lead="How we're building First Breakfast — decisions, lessons and the people behind every breakfast." />
      <section className="section !pt-12">
        <div className="container-page">
          <Reveal>
            <Link href={`/stories/${lead.slug}`} className="group grid overflow-hidden rounded-3xl bg-white ring-1 ring-line md:grid-cols-2">
              <div className="relative aspect-[16/10] md:aspect-auto md:min-h-80">
                <Image src={lead.image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              </div>
              <div className="flex flex-col justify-center p-6 sm:p-10">
                <span className="w-fit rounded-full bg-teal-100 px-2.5 py-1 text-xs font-bold text-teal-800">{lead.tag}</span>
                <h2 className="t-h3 mt-4 group-hover:text-teal-700">{lead.title}</h2>
                <p className="mt-3 text-ink-soft">{lead.excerpt}</p>
                <p className="mt-6 text-sm font-semibold text-teal-700">Read story · {lead.read}</p>
              </div>
            </Link>
          </Reveal>
          <ul className="mt-6 grid gap-6 md:grid-cols-2">
            {rest.map((s) => (
              <li key={s.slug}>
                <Link href={`/stories/${s.slug}`} className="group block">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-teal-50">
                    <Image src={s.image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-teal-900">{s.tag}</span>
                  </div>
                  <h2 className="mt-4 text-xl font-bold group-hover:text-teal-700">{s.title}</h2>
                  <p className="mt-2 text-ink-soft">{s.excerpt}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
