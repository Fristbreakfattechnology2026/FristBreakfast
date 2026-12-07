"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { HandHeart, Users } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Sticky thumb-zone CTA bar on phones; appears after the hero scrolls away. */
export function MobileCta() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 520);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (pathname.startsWith("/get-involved") || pathname.startsWith("/contact")) return null;

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-xl transition-transform duration-300 sm:hidden",
        show ? "translate-y-0" : "translate-y-full",
      )}
    >
      <div className="grid grid-cols-2 gap-2.5">
        <ButtonLink href="/get-involved#volunteer" variant="secondary" size="md">
          <Users /> Volunteer
        </ButtonLink>
        <ButtonLink href="/get-involved#partner" size="md">
          <HandHeart /> Partner
        </ButtonLink>
      </div>
    </div>
  );
}
