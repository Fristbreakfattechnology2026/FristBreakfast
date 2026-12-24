import type { Metadata } from "next";
import { Lock } from "lucide-react";
import { LoginForm } from "@/components/platform/login-form";
import { AuthShell } from "@/components/platform/auth-shell";

export const metadata: Metadata = { title: "Platform demo", robots: { index: false } };

export default function LoginPage() {
  return (
    <AuthShell badge="Demo · sample data">
      <span className="grid size-12 place-items-center rounded-2xl bg-teal-100 text-teal-700">
        <Lock className="size-5" aria-hidden />
      </span>
      <h1 className="mt-6 font-display text-[2rem] font-extrabold leading-tight tracking-[-0.02em] text-teal-950">Platform demo</h1>
      <p className="mt-2 text-ink-soft">Explore the operations platform with sample data. Nothing here is real, and changes stay in your browser.</p>
      <LoginForm />
    </AuthShell>
  );
}
