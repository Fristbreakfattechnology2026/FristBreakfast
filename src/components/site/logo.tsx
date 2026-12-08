import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import mark from "../../../public/images/logo-mark.png";

/** Official First Breakfast mark (sun, bowl and open book) on its brand-teal tile. */
export function LogoMark({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <Image
      src={mark}
      alt=""
      aria-hidden
      priority
      sizes="48px"
      className={cn("size-10 shrink-0 rounded-xl", inverted ? "ring-1 ring-white/25" : "shadow-sm", className)}
    />
  );
}

export function Logo({ inverted, className }: { inverted?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2.5", className)} aria-label="First Breakfast home">
      <LogoMark inverted={inverted} />
      <span className="leading-none">
        <span className={cn("block font-display text-[1.2rem] font-bold tracking-tight", inverted ? "text-white" : "text-teal-950")}>
          First Breakfast
        </span>
        <span className={cn("mt-1 block text-[0.65rem] font-semibold uppercase tracking-[0.18em]", inverted ? "text-teal-300" : "text-teal-600")}>
          Start Full. Learn More.
        </span>
      </span>
    </Link>
  );
}
