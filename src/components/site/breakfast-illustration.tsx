import { cn } from "@/lib/utils";

/** Brand illustration of the initial breakfast package: one fruit, one nutty bar, one juice. */
export function BreakfastIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 380" className={cn("h-auto w-full", className)} role="img" aria-label="Illustration of a breakfast package: a fruit, a nutty bar and a juice">
      <defs>
        <linearGradient id="sun" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FDE0A8" />
          <stop offset="1" stopColor="#FFF8EC" />
        </linearGradient>
        <linearGradient id="juice" x1="0" x2="1">
          <stop offset="0" stopColor="#20B2AA" />
          <stop offset="1" stopColor="#17968F" />
        </linearGradient>
        <linearGradient id="tray" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#0E6470" />
          <stop offset="1" stopColor="#0A4D5C" />
        </linearGradient>
      </defs>

      {/* sunrise */}
      <circle cx="200" cy="190" r="150" fill="url(#sun)" />
      <circle cx="200" cy="190" r="104" fill="#FFEFD2" />
      <g stroke="#F9C46F" strokeWidth="5" strokeLinecap="round" opacity=".9">
        <path d="M200 22v20" />
        <path d="M82 70l14 14" />
        <path d="M318 70l-14 14" />
        <path d="M36 180h20" />
        <path d="M344 180h20" />
      </g>

      {/* juice box */}
      <g>
        <path d="M232 132l10-22h56l10 22z" fill="#127A75" />
        <rect x="232" y="132" width="76" height="150" rx="10" fill="url(#juice)" />
        <rect x="244" y="168" width="52" height="64" rx="10" fill="#fff" />
        <circle cx="270" cy="192" r="14" fill="#F4A940" />
        <path d="M262 222h16" stroke="#B8EBE4" strokeWidth="4" strokeLinecap="round" />
        <path d="M284 110V72l18-14" fill="none" stroke="#0A4D5C" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      </g>

      {/* apple */}
      <g>
        <path d="M150 182c-8-16 2-30 14-34" fill="none" stroke="#5B3A1E" strokeWidth="6" strokeLinecap="round" />
        <path d="M156 160c10-18 32-20 40-10-12 14-28 16-40 10z" fill="#20B2AA" />
        <path d="M148 184c-28-14-64 2-64 40 0 36 26 66 48 66 10 0 12-4 18-4s8 4 18 4c22 0 46-30 46-66 0-38-36-54-66-40z" fill="#EF6B4B" />
        <path d="M108 214c4-14 14-20 24-22" fill="none" stroke="#fff" strokeOpacity=".55" strokeWidth="7" strokeLinecap="round" />
      </g>

      {/* nutty bar */}
      <g transform="rotate(-8 210 268)">
        <rect x="128" y="246" width="164" height="46" rx="14" fill="#F4A940" />
        <path d="M128 260h18v18h-18zM274 260h18v18h-18z" fill="#E08D1F" />
        <rect x="170" y="256" width="80" height="26" rx="8" fill="#FFF8EC" />
        <g fill="#B86D12">
          <circle cx="188" cy="269" r="4" />
          <circle cx="204" cy="265" r="3" />
          <circle cx="218" cy="271" r="4" />
          <circle cx="233" cy="266" r="3" />
        </g>
      </g>

      {/* tray */}
      <path d="M44 286h312l-20 58a16 16 0 0 1-15 11H79a16 16 0 0 1-15-11z" fill="url(#tray)" />
      <rect x="36" y="276" width="328" height="18" rx="9" fill="#0B5866" />
      <path d="M150 322h100" stroke="#7FD8CF" strokeWidth="5" strokeLinecap="round" opacity=".6" />
    </svg>
  );
}
