"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "./logo";
import { ButtonLink } from "@/components/ui/button";
import { siteNav } from "@/lib/site";
import { cn } from "@/lib/utils";

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu on navigation (state adjusted during render, not in an effect).
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const dark = !scrolled && !open;

  return (
    <header
      className={cn(
        "sticky top-0 z-50 transition-[background-color,box-shadow] duration-300",
        // No backdrop-blur while the menu is open: backdrop-filter makes the header the containing
        // block for the `fixed` menu panel, which then collapses to zero height.
        open ? "bg-white shadow-[0_1px_0_var(--color-line)]" : scrolled ? "bg-white/90 shadow-[0_1px_0_var(--color-line)] backdrop-blur-xl" : "bg-transparent",
      )}
    >
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Skip to content
      </a>
      <div className="container-page flex h-[4.25rem] items-center justify-between gap-4 lg:h-20">
        <Logo inverted={dark} />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {siteNav.map((item) => {
              const active = pathname === item.href;
              return (
                <li key={item.href}>
                  {/* Full page load on purpose: each section opens as its own page. */}
                  <a
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative rounded-full px-3.5 py-2 text-[0.9375rem] font-medium transition-colors",
                      dark ? (active ? "text-white" : "text-teal-100/85 hover:text-white") : active ? "text-teal-900" : "text-ink-soft hover:text-teal-900",
                    )}
                  >
                    {item.label}
                    {active && (
                      <motion.span layoutId="nav-dot" className="absolute inset-x-3.5 -bottom-0.5 h-0.5 rounded-full bg-teal-400" />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ButtonLink href="/get-involved" size="sm" variant={dark ? "accent" : "primary"} className="hidden sm:inline-flex">
            Get involved <ArrowRight />
          </ButtonLink>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className={cn("grid size-11 cursor-pointer place-items-center rounded-full ring-1 lg:hidden", dark ? "bg-white/10 text-white ring-white/25 backdrop-blur" : "bg-white text-teal-950 ring-line")}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 top-[4.25rem] bottom-0 overflow-y-auto bg-white lg:hidden"
          >
            <nav aria-label="Mobile" className="container-page flex min-h-full flex-col py-6">
              <ul className="divide-y divide-line">
                {[{ href: "/", label: "Home" }, ...siteNav, { href: "/get-involved", label: "Get Involved" }].map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.03 * i, duration: 0.25 }}
                  >
                    <a
                      href={item.href}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between py-4 font-display text-2xl",
                        pathname === item.href ? "text-teal-600" : "text-teal-950",
                      )}
                    >
                      {item.label}
                      <ArrowRight className="size-5 text-teal-400" />
                    </a>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-auto grid gap-3 pt-8">
                <ButtonLink href="/get-involved#partner" size="lg">Partner with us</ButtonLink>
                <ButtonLink href="/get-involved#volunteer" size="lg" variant="secondary">Volunteer with us</ButtonLink>
                {process.env.NEXT_PUBLIC_PLATFORM_ENABLED === "on" && (
                  <Link href="/platform/login" className="py-2 text-center text-sm font-medium text-ink-soft">
                    Team login →
                  </Link>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
