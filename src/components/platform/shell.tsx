"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Bell, ChevronDown, Lock, LogOut, MoreHorizontal, RotateCcw, X } from "lucide-react";
import { LogoMark } from "@/components/site/logo";
import { platformNav } from "./nav";
import { Toaster, toast } from "./kit";
import { useStore } from "@/lib/store";
import { useAlerts } from "@/lib/alerts";
import { can, ROLE_LABEL, type Module } from "@/lib/domain/logic";
import type { Role } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

const isActive = (pathname: string, href: string) => (href === "/platform/demo/dashboard" ? pathname === href : pathname.startsWith(href));
const ROLES = Object.keys(ROLE_LABEL) as Role[];

function useHydrated() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const done = () => setReady(true);
    const unsub = useStore.persist.onFinishHydration(done);
    if (useStore.persist.hasHydrated()) done();
    // rehydrate() returns undefined when storage is blocked (private mode, third-party frames):
    // fall back to the in-memory seed instead of waiting forever.
    else Promise.resolve(useStore.persist.rehydrate()).then(done, done);
    return unsub;
  }, []);
  return ready;
}

function RoleMenu({ compact }: { compact?: boolean }) {
  const role = useStore((s) => s.role);
  const userName = useStore((s) => s.userName);
  const setRole = useStore((s) => s.setRole);
  const reset = useStore((s) => s.resetDemo);
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Account and role"
        className={cn("flex w-full cursor-pointer items-center gap-3 rounded-2xl text-left", compact ? "p-0.5" : "bg-white/5 p-3 hover:bg-white/10")}
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sun-400 text-sm font-bold text-teal-950">{userName.split(" ").pop()?.[0]}</span>
        {!compact && (
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">{userName}</span>
            <span className="block truncate text-xs text-teal-300">{ROLE_LABEL[role]}</span>
          </span>
        )}
        {!compact && <ChevronDown className="size-4 text-teal-300" />}
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className={cn("absolute z-50 w-72 rounded-2xl bg-white p-2 text-ink shadow-lift ring-1 ring-line", compact ? "right-0 top-12" : "bottom-16 left-0")}
            >
              <p className="px-3 pt-2 pb-1 text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-soft">View as role (demo)</p>
              {ROLES.map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    setRole(r);
                    setOpen(false);
                    toast.success(`Now viewing as ${ROLE_LABEL[r]}`);
                  }}
                  className={cn("flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium", r === role ? "bg-teal-50 text-teal-900" : "hover:bg-slate-50")}
                >
                  {ROLE_LABEL[r]}
                  {r === role && <span className="size-2 rounded-full bg-teal-500" />}
                </button>
              ))}
              <div className="my-2 h-px bg-line" />
              <button
                onClick={() => {
                  reset();
                  setOpen(false);
                  toast.success("Demo data reset");
                }}
                className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft hover:bg-slate-50"
              >
                <RotateCcw className="size-4" /> Reset demo data
              </button>
              <Link href="/platform/demo" className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-soft hover:bg-slate-50">
                <LogOut className="size-4" /> Sign out
              </Link>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

const dotTone = { info: "bg-sky-400", warning: "bg-amber-400", danger: "bg-orange-500" };

function AlertsBell() {
  const alerts = useAlerts();
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-label={`Notifications (${alerts.length})`} className="relative grid size-10 cursor-pointer place-items-center rounded-full bg-white ring-1 ring-line">
        <Bell className="size-[1.1rem] text-teal-900" />
        {alerts.length > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-sun-500 px-1 text-[0.65rem] font-bold text-white ring-2 ring-white">{alerts.length}</span>}
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              className="fixed inset-x-3 top-16 z-50 max-h-[70dvh] overflow-y-auto rounded-2xl bg-white shadow-lift ring-1 ring-line sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-96"
            >
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <p className="font-bold text-teal-950">Notifications</p>
                <Link href="/platform/demo/settings" onClick={() => setOpen(false)} className="text-xs font-semibold text-teal-700">Configure</Link>
              </div>
              {alerts.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-ink-soft">All clear — nothing needs attention.</p>
              ) : (
                <ul className="divide-y divide-line">
                  {alerts.map((a) => (
                    <li key={a.id}>
                      <Link href={a.href} onClick={() => setOpen(false)} className="flex gap-3 px-4 py-3 hover:bg-teal-50/50">
                        <span className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", dotTone[a.tone])} />
                        <span>
                          <span className="block text-sm font-semibold text-teal-950">{a.title}</span>
                          <span className="block text-xs text-ink-soft">{a.meta}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Guard({ module, children }: { module: Module; children: React.ReactNode }) {
  const role = useStore((s) => s.role);
  if (can(role, module)) return <>{children}</>;
  return (
    <div className="grid place-items-center rounded-3xl bg-white px-6 py-16 text-center ring-1 ring-line">
      <span className="grid size-14 place-items-center rounded-2xl bg-orange-50 text-orange-700"><Lock className="size-6" /></span>
      <h2 className="mt-5 text-xl font-bold text-teal-950">You don&apos;t have access to this module</h2>
      <p className="mt-2 max-w-sm text-sm text-ink-soft">The {ROLE_LABEL[role]} role can&apos;t view this area. Ask a Super Admin if you need access.</p>
      <Link href="/platform/demo/dashboard" className="mt-6 text-sm font-semibold text-teal-700">Back to dashboard</Link>
    </div>
  );
}

export function PlatformShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const ready = useHydrated();
  const role = useStore((s) => s.role);
  const [more, setMore] = useState(false);
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setMore(false);
  }

  const nav = platformNav.filter((n) => can(role, n.module));
  const mobileMain = nav.slice(0, 4);
  const current = platformNav.find((n) => isActive(pathname, n.href));
  const groups = ["Operations", "Resources", "Insights"] as const;

  return (
    <div className="min-h-dvh bg-[#F3F8F7] lg:grid lg:grid-cols-[264px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-teal-950 p-4 text-teal-100 lg:flex">
        <Link href="/platform/demo/dashboard" className="flex items-center gap-2.5 px-2 py-2">
          <LogoMark inverted className="size-8" />
          <span>
            <span className="block text-[0.95rem] font-bold text-white">First Breakfast</span>
            <span className="block text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-teal-400">Operations</span>
          </span>
        </Link>
        <nav aria-label="Platform" className="mt-5 grid gap-5">
          {groups.map((g) => {
            const items = nav.filter((n) => n.group === g);
            if (!items.length) return null;
            return (
              <div key={g}>
                <p className="px-3 pb-1.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-teal-500">{g}</p>
                <div className="grid gap-0.5">
                  {items.map((n) => {
                    const active = isActive(pathname, n.href);
                    return (
                      <Link
                        key={n.href}
                        href={n.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors",
                          active ? "bg-white/10 text-white" : "text-teal-100/75 hover:bg-white/5 hover:text-white",
                        )}
                      >
                        {active && <span className="absolute inset-y-2 left-0 w-1 rounded-full bg-teal-300" />}
                        <n.icon className={cn("size-[1.1rem]", active && "text-teal-300")} />
                        {n.label}
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>
        <div className="mt-auto pt-4">{ready && <RoleMenu />}</div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <Link href="/platform/demo/dashboard" className="lg:hidden" aria-label="Dashboard">
            <LogoMark className="size-8" />
          </Link>
          <h1 className="truncate text-[1.05rem] font-bold text-teal-950">{current?.label ?? "Platform"}</h1>
          <div className="ml-auto flex items-center gap-2">
            {ready && <AlertsBell />}
            <div className="lg:hidden">{ready && <RoleMenu compact />}</div>
          </div>
        </header>

        <div className="border-b border-sun-200 bg-sun-50 px-4 py-1.5 text-center text-[0.72rem] font-medium text-sun-600 sm:px-6">
          Demo mode · sample data stored in this browser only — not actual First Breakfast impact.
        </div>

        <main className="flex-1 px-4 pt-5 pb-28 sm:px-6 lg:px-8 lg:pt-8 lg:pb-12">
          {ready ? children : <div className="grid gap-3">{[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-white" />)}</div>}
        </main>
      </div>

      <nav aria-label="Platform mobile" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <ul className="grid grid-cols-5">
          {mobileMain.map((n) => {
            const active = isActive(pathname, n.href);
            return (
              <li key={n.href}>
                <Link href={n.href} aria-current={active ? "page" : undefined} className="flex h-16 flex-col items-center justify-center gap-1 text-[0.68rem] font-semibold">
                  <span className={cn("grid h-7 w-12 place-items-center rounded-full transition-colors", active ? "bg-teal-100 text-teal-800" : "text-slate-500")}>
                    <n.icon className="size-5" />
                  </span>
                  <span className={cn("max-w-full truncate px-1", active ? "text-teal-900" : "text-slate-500")}>{n.label.split(" ")[0]}</span>
                </Link>
              </li>
            );
          })}
          <li className="col-start-5">
            <button onClick={() => setMore(true)} className="flex h-16 w-full cursor-pointer flex-col items-center justify-center gap-1 text-[0.68rem] font-semibold text-slate-500">
              <span className="grid h-7 w-12 place-items-center"><MoreHorizontal className="size-5" /></span>
              More
            </button>
          </li>
        </ul>
      </nav>

      <AnimatePresence>
        {more && (
          <>
            <motion.div className="fixed inset-0 z-50 bg-teal-950/40 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMore(false)} />
            <motion.div
              role="dialog"
              aria-label="All modules"
              className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] lg:hidden"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", bounce: 0, duration: 0.35 }}
            >
              <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-slate-200" />
              <div className="flex items-center justify-between">
                <p className="text-lg font-bold">All modules</p>
                <button onClick={() => setMore(false)} aria-label="Close" className="grid size-10 cursor-pointer place-items-center rounded-full ring-1 ring-line">
                  <X className="size-4" />
                </button>
              </div>
              <ul className="mt-4 grid grid-cols-3 gap-2">
                {nav.map((n) => (
                  <li key={n.href}>
                    <Link href={n.href} className={cn("flex h-full flex-col items-center gap-2 rounded-2xl p-3 text-center text-xs font-semibold", isActive(pathname, n.href) ? "bg-teal-100 text-teal-900" : "bg-[#F3F8F7] text-ink-soft")}>
                      <n.icon className="size-5" />
                      {n.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </motion.div>
          </>
        )}
      </AnimatePresence>
      <Toaster />
    </div>
  );
}
