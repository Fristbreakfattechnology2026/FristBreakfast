"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { ROLE_LABEL } from "@/lib/domain/logic";
import type { Role } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

const ROLE_HINT: Record<Role, string> = {
  super_admin: "Everything, incl. settings & audit log",
  management: "Dashboard, operations, finance, reports",
  ops: "Schools, requests, packing, deliveries",
  volunteer_coord: "Volunteers and activities",
  finance: "Expenses, suppliers, costs, reports",
};

export function LoginForm() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("super_admin");
  const [step, setStep] = useState<"login" | "mfa">("login");
  const [code, setCode] = useState("");
  const needsMfa = role === "super_admin" || role === "management";

  const enter = async () => {
    await useStore.persist.rehydrate();
    useStore.getState().setRole(role);
    router.push("/platform/demo/dashboard");
  };

  if (step === "mfa")
    return (
      <form className="mt-8 grid gap-5" onSubmit={(e) => { e.preventDefault(); if (code.length === 6) void enter(); }}>
        <div className="rounded-2xl bg-teal-50 p-4 text-sm text-ink-soft">
          <p className="flex items-center gap-2 font-semibold text-teal-950"><ShieldCheck className="size-4 text-teal-600" /> Two-step verification</p>
          <p className="mt-1">Administrators confirm sign-in with a 6-digit code. Demo: type any 6 digits.</p>
        </div>
        <input
          autoFocus
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
          aria-label="6-digit code"
          className="h-14 w-full rounded-xl bg-white text-center text-2xl font-bold tracking-[0.6em] ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-teal-400"
        />
        <Button type="submit" size="lg" disabled={code.length !== 6}>Verify & continue <ArrowRight /></Button>
        <button type="button" onClick={() => setStep("login")} className="text-sm font-semibold text-ink-soft">Back</button>
      </form>
    );

  return (
    <form className="mt-8 grid gap-5" onSubmit={(e) => { e.preventDefault(); if (needsMfa) setStep("mfa"); else void enter(); }}>
      <label className="grid gap-1.5">
        <span className="text-sm font-semibold text-teal-950">Email</span>
        <input type="email" autoComplete="email" defaultValue="demo@firstbreakfast.in" className="h-12 rounded-xl bg-white px-4 ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-teal-400" />
      </label>
      <label className="grid gap-1.5">
        <span className="text-sm font-semibold text-teal-950">Password</span>
        <input type="password" autoComplete="current-password" defaultValue="demo-password" className="h-12 rounded-xl bg-white px-4 ring-1 ring-line focus:outline-none focus:ring-2 focus:ring-teal-400" />
      </label>
      <fieldset className="grid gap-2">
        <legend className="mb-1.5 text-sm font-semibold text-teal-950">Sign in as (demo)</legend>
        {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
          <label key={r} className={cn("flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3 ring-1 transition-colors", role === r ? "bg-teal-50 ring-teal-400" : "bg-white ring-line hover:bg-teal-50/50")}>
            <input type="radio" name="role" checked={role === r} onChange={() => setRole(r)} className="size-4 accent-teal-700" />
            <span>
              <span className="block text-sm font-semibold text-teal-950">{ROLE_LABEL[r]}</span>
              <span className="block text-xs text-ink-soft">{ROLE_HINT[r]}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <Button type="submit" size="lg">Sign in <ArrowRight /></Button>
    </form>
  );
}
