"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export type TimelineItem = {
  title: string;
  /** One paragraph, or several. */
  description: string | string[];
  /** Short label shown large beside the entry, e.g. "2018" or "Now". */
  date: string;
  image?: string;
  imageAlt?: string;
  /** Small note under the image. */
  caption?: string;
  /** Optional list shown as pills under the text, with a small heading. */
  tags?: string[];
  tagsLabel?: string;
  /** Show the entry as a pull quote instead of a paragraph. */
  quote?: boolean;
};

/**
 * Vertical timeline: a sticky date on the left, the story on the right, and a line
 * that fills in as you scroll. Works as a single column on phones.
 */
export default function Timeline({ items }: { items: TimelineItem[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const fill = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <ol ref={ref} className="relative">
      {/* the line: grey track + teal fill that follows the scroll */}
      <span aria-hidden className="absolute bottom-0 left-[1.125rem] top-0 w-px bg-line md:left-[calc(33.333%-0.5px)]" />
      <motion.span
        aria-hidden
        style={{ height: reduce ? "100%" : fill }}
        className="absolute left-[1.125rem] top-0 w-px origin-top bg-gradient-to-b from-sun-400 via-teal-500 to-teal-700 md:left-[calc(33.333%-0.5px)]"
      />

      {items.map((item, i) => {
        const paras = Array.isArray(item.description) ? item.description : [item.description];
        return (
          <li key={item.title} className="relative grid gap-4 py-9 pl-11 pr-4 md:grid-cols-3 md:gap-0 md:py-16 md:pl-0 md:pr-0">
            {/* dot */}
            <span
              aria-hidden
              className="absolute left-[1.125rem] top-10 grid size-4 -translate-x-1/2 place-items-center rounded-full bg-white ring-1 ring-line md:left-1/3 md:top-[4.4rem]"
            >
              <span className="size-2 rounded-full bg-teal-600" />
            </span>

            {/* date */}
            <div className="md:pr-10 md:text-right lg:pr-14">
              <div className="md:sticky md:top-28">
                <p className="text-sm font-semibold text-teal-600">{String(i + 1).padStart(2, "0")}</p>
                <p className="mt-1 text-3xl font-extrabold tracking-tight text-teal-950 md:text-4xl lg:text-5xl">{item.date}</p>
              </div>
            </div>

            {/* story */}
            <div className="md:col-span-2 md:pl-10 md:pr-8 lg:pl-14 lg:pr-14">
              <h3 className="text-xl font-bold tracking-tight text-teal-950 md:text-2xl">{item.title}</h3>
              {item.quote ? (
                <blockquote className="mt-4 border-l-4 border-sun-400 pl-5 text-xl font-semibold leading-snug text-teal-950 md:text-2xl">
                  {paras[0]}
                </blockquote>
              ) : (
                <div className="mt-3 grid max-w-[62ch] gap-4 text-base leading-[1.75] text-ink/80 md:text-[1.0625rem]">
                  {paras.map((p) => <p key={p.slice(0, 32)}>{p}</p>)}
                </div>
              )}
              {item.tags?.length ? (
                <div className="mt-5">
                  {item.tagsLabel && <p className="text-base font-semibold text-teal-800">{item.tagsLabel}</p>}
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {item.tags.map((t) => (
                      <li key={t}>
                        <Badge variant="outline" className="whitespace-normal rounded-2xl px-3 py-1.5 sm:rounded-full text-[0.9375rem] font-medium leading-snug text-teal-900">
                          <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-sun-400" />
                          {t}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {item.image && (
                <figure className="mt-6">
                  <div className={cn("relative aspect-[16/10] overflow-hidden rounded-2xl bg-teal-100 ring-1 ring-line")}>
                    <Image src={item.image} alt={item.imageAlt ?? ""} fill quality={85} sizes="(min-width:1280px) 700px, (min-width:768px) 60vw, 100vw" className="object-cover" />
                  </div>
                  {item.caption && <figcaption className="mt-2 text-xs text-ink-soft">{item.caption}</figcaption>}
                </figure>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
