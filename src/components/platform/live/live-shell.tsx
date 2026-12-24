"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Building2, ClipboardList, Inbox, LayoutDashboard, LogOut, Package, ShieldCheck, Truck, UserCog, Users, Wallet, Warehouse, Apple } from "lucide-react";
import { LogoMark } from "@/components/site/logo";
import { Toaster } from "@/components/platform/kit";
import { SignOutLink } from "./auth-forms";
import { can, ROLE_LABEL, type Module } from "@/lib/domain/logic";
import type { Role } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string; icon: React.ElementType; module: Module | "team"; live: boolean };

export const LIVE_NAV: Item[] = [
  { href: "/platform", label: "Dashboard", icon: LayoutDashboard, module: "dashboard", live: true },
  { href: "/platform/requests", label: "Requests", icon: ClipboardList, module: "requests", live: true },
  { href: "/platform/schools", label: "Schools", icon: Building2, module: "schools", live: true },
  { href: "/platform/enquiries", label: "Enquiries", icon: Inbox, module: "enquiries", live: true },
  { href: "/platform/team", label: "Team & access", icon: UserCog, module: "team", live: true },
  { href: "#", label: "Packing", icon: Package, module: "packing", live: false },
  { href: "#", label: "Deliveries", icon: Truck, module: "deliveries", live: false },
  { href: "#", label: "Products & stock", icon: Apple, module: "products", live: false },
  { href: "#", label: "Suppliers", icon: Warehouse, module: "suppliers", live: false },
  { href: "#", label: "Volunteers", icon: Users, module: "volunteers", live: false },
  { href: "#", label: "Finance", icon: Wallet, module: "finance", live: false },
  { href: "#", label: "Impact reports", icon: BarChart3, module: "reports", live: false },
];

const allowed = (roles: Role[], m: Module | "team") => (m === "team" ? roles.includes("super_admin") : roles.some((r) => can(r, m)));
const isActive = (path: string, href: string) => (href === "/platform" ? path === href : path.startsWith(href));

function Account({ compact, name, email, roles, mfa, initials }: { compact?: boolean; name: string; email: string; roles: Role[]; mfa: boolean; initials: string }) {
  const [menu, setMenu] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Account" className={cn("flex w-full cursor-pointer items-center gap-3 rounded-2xl text-left", compact ? "p-0.5" : "bg-white/5 p-3 hover:bg-white/10")}>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sun-400 text-sm font-bold text-teal-950">{initials}</span>
        {!compact && (
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">{name}</span>
            <span className="block truncate text-xs text-teal-300">{roles.map((r) => ROLE_LABEL[r]).join(", ")}</span>
          </span>
        )}
      </button>
      {menu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setMenu(false)} />
          <div className={cn("absolute z-50 w-72 rounded-2xl bg-white p-2 text-ink shadow-lift ring-1 ring-line", compact ? "right-0 top-12" : "bottom-16 left-0")}>
            <div className="px-3 py-2">
              <p className="truncate text-sm font-semibold text-teal-950">{name}</p>
              <p className="truncate text-xs text-ink-soft">{email}</p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-teal-700">
                <ShieldCheck className="size-3.5" /> {mfa ? "Two step verification on" : "Password sign in"}
              </p>
            </div>
            <div className="my-1 h-px bg-line" />
            <span className="flex items-center gap-2 rounded-xl px-3 py-2.5 hover:bg-slate-50">
              <LogOut className="size-4 text-ink-soft" />
              <SignOutLink className="cursor-pointer text-sm font-medium text-ink-soft" />
            </span>
          </div>
        </>
      )}
    </div>
  );
}

export function LiveShell({ name, email, roles, mfa, children }: { name: string; email: string; roles: Role[]; mfa: boolean; children: React.ReactNode }) {
  const pathname = usePathname();
  const items = LIVE_NAV.filter((n) => allowed(roles, n.module));
  const liveItems = items.filter((n) => n.live);
  const soon = items.filter((n) => !n.live);
  const current = liveItems.find((n) => isActive(pathname, n.href));
  const initials = name.split(/\s+/).map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="min-h-dvh bg-[#F3F8F7] lg:grid lg:grid-cols-[264px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-teal-950 p-4 text-teal-100 lg:flex">
        <Link href="/platform" className="flex items-center gap-2.5 px-2 py-2">
          <LogoMark inverted className="size-8" />
          <span>
            <span className="block text-[0.95rem] font-bold text-white">First Breakfast</span>
            <span className="block text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-teal-400">Operations</span>
          </span>
        </Link>
        <nav aria-label="Platform" className="mt-5 grid gap-0.5">
          {liveItems.map((n) => {
            const active = isActive(pathname, n.href);
            return (
              <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined} className={cn("relative flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors", active ? "bg-white/10 text-white" : "text-teal-100/75 hover:bg-white/5 hover:text-white")}>
                {active && <span className="absolute inset-y-2 left-0 w-1 rounded-full bg-teal-300" />}
                <n.icon className={cn("size-[1.1rem]", active && "text-teal-300")} />
                {n.label}
              </Link>
            );
          })}
          {soon.length > 0 && (
            <>
              <p className="mt-5 px-3 pb-1.5 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-teal-500">Being connected</p>
              {soon.map((n) => (
                <span key={n.label} className="flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium text-teal-100/40" title="This module is being connected to the live database">
                  <n.icon className="size-[1.1rem]" />
                  {n.label}
                  <span className="ml-auto rounded-full bg-white/5 px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider text-teal-400/70">Soon</span>
                </span>
              ))}
            </>
          )}
        </nav>
        <div className="mt-auto pt-4"><Account name={name} email={email} roles={roles} mfa={mfa} initials={initials} /></div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <Link href="/platform" className="lg:hidden" aria-label="Dashboard"><LogoMark className="size-8" /></Link>
          <h1 className="truncate text-[1.05rem] font-bold text-teal-950">{current?.label ?? "Platform"}</h1>
          <div className="ml-auto lg:hidden"><Account compact name={name} email={email} roles={roles} mfa={mfa} initials={initials} /></div>
        </header>
        <main className="flex-1 px-4 pt-5 pb-28 sm:px-6 lg:px-8 lg:pt-8 lg:pb-12">{children}</main>
      </div>

      <nav aria-label="Platform mobile" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        <ul className="grid" style={{ gridTemplateColumns: `repeat(${liveItems.length}, minmax(0, 1fr))` }}>
          {liveItems.map((n) => {
            const active = isActive(pathname, n.href);
            return (
              <li key={n.href}>
                <Link href={n.href} aria-current={active ? "page" : undefined} className="flex h-16 flex-col items-center justify-center gap-1 text-[0.68rem] font-semibold">
                  <span className={cn("grid h-7 w-12 place-items-center rounded-full transition-colors", active ? "bg-teal-100 text-teal-800" : "text-slate-500")}><n.icon className="size-5" /></span>
                  <span className={cn("max-w-full truncate px-1", active ? "text-teal-900" : "text-slate-500")}>{n.label.split(" ")[0]}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <Toaster />
    </div>
  );
}
