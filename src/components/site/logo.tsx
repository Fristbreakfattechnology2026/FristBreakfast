import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className, inverted }: { className?: string; inverted?: boolean }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("size-9", className)} aria-hidden>
      <rect width="40" height="40" rx="12" fill={inverted ? "#ffffff" : "#0A4D5C"} />
      {/* rising sun */}
      <path d="M11 24a9 9 0 0 1 18 0Z" fill="#F4A940" />
      {/* rays */}
      <g stroke={inverted ? "#0A4D5C" : "#7FD8CF"} strokeWidth="2" strokeLinecap="round">
        <path d="M20 9.5v3" />
        <path d="M10.2 13.6l2.1 2.1" />
        <path d="M29.8 13.6l-2.1 2.1" />
      </g>
      {/* bowl / horizon */}
      <path d="M8 24h24a12 6.5 0 0 1-24 0Z" fill={inverted ? "#20B2AA" : "#20B2AA"} />
    </svg>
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
