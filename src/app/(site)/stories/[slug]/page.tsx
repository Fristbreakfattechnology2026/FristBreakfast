import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { CtaBand } from "@/components/site/blocks";
import { stories, storyBodies } from "@/lib/site";

export function generateStaticParams() {
  return stories.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/stories/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const s = stories.find((x) => x.slug === slug);
  return { title: s?.title ?? "Story", description: s?.excerpt };
}

export default async function StoryPage({ params }: PageProps<"/stories/[slug]">) {
  const { slug } = await params;
  const story = stories.find((s) => s.slug === slug);
  if (!story) notFound();
  const body = storyBodies[slug] ?? [];
  const next = stories[(stories.indexOf(story) + 1) % stories.length];

  return (
    <>
      <article>
        <header className="relative isolate -mt-[4.25rem] overflow-hidden bg-teal-950 pt-[4.25rem] lg:-mt-20 lg:pt-20">
          <Image src={story.image} alt="" fill priority sizes="100vw" className="-z-10 object-cover opacity-50" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-teal-950 via-teal-950/70 to-teal-950/40" />
          <div className="container-page max-w-3xl pt-20 pb-14 sm:pt-28 sm:pb-20">
            <Link href="/stories" className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-200 hover:text-white"><ArrowLeft className="size-4" /> All stories</Link>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-sun-300">{story.tag} · {story.read}</p>
            <h1 className="t-h1 mt-3 !text-white">{story.title}</h1>
            <p className="mt-4 text-lg text-teal-100">{story.excerpt}</p>
          </div>
        </header>
        <div className="container-page max-w-3xl py-12 sm:py-16">
          <div className="grid gap-5 text-[1.0625rem] leading-[1.8] text-ink">
            {body.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          <Link href={`/stories/${next.slug}`} className="group mt-12 flex items-center justify-between gap-4 rounded-2xl bg-white p-5 ring-1 ring-line hover:shadow-soft">
            <span>
              <span className="block text-xs font-semibold text-ink-soft">Next story</span>
              <span className="block font-bold text-teal-950 group-hover:text-teal-700">{next.title}</span>
            </span>
            <ArrowRight className="size-5 text-teal-600 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </article>
      <CtaBand />
    </>
  );
}
