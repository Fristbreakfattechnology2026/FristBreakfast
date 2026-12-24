import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/site/logo";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between">
          <Logo />
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-teal-900">
            <ArrowLeft className="size-4" /> Website
          </Link>
        </div>
        <div className="mx-auto my-auto w-full max-w-sm py-12">{children}</div>
      </div>
      <div className="relative hidden overflow-hidden bg-teal-900 lg:flex lg:flex-col lg:justify-center lg:p-16">
        <div aria-hidden className="absolute -right-24 -top-24 size-96 rounded-full bg-sun-400/20 blur-3xl" />
        <div aria-hidden className="absolute -bottom-24 -left-24 size-96 rounded-full bg-teal-400/20 blur-3xl" />
        <div className="relative mx-auto w-full max-w-md">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-lift ring-1 ring-white/10">
            <Image src="/images/volunteers-packing.webp" alt="" fill sizes="40vw" className="object-cover" />
          </div>
          <p className="mt-10 font-display text-3xl leading-snug text-white">Which school needs breakfast, and did it arrive?</p>
          <p className="mt-3 text-teal-100">Plan requests, packing and deliveries in one place, with every number verified.</p>
        </div>
      </div>
    </div>
  );
}
