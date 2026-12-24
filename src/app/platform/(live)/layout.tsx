import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { UserX } from "lucide-react";
import { getViewer } from "@/lib/auth";
import { LiveShell } from "@/components/platform/live/live-shell";
import { SignOutLink } from "@/components/platform/live/auth-forms";
import { Logo } from "@/components/site/logo";

export const metadata: Metadata = {
  title: { default: "Platform", template: "%s · First Breakfast platform" },
  robots: { index: false, follow: false },
};

export default function LiveLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellSkeleton />}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}

async function Gate({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  if (!viewer) redirect("/platform/login");
  if (viewer.needsMfa && viewer.aal !== "aal2") redirect("/platform/mfa");
  if (viewer.roles.length === 0)
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-[#F3F8F7] px-6 py-10">
        <Logo />
        <div className="max-w-sm rounded-3xl bg-white p-8 text-center ring-1 ring-line">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-orange-50 text-orange-700"><UserX className="size-6" /></span>
          <h1 className="mt-5 text-xl font-bold text-teal-950">No role assigned yet</h1>
          <p className="mt-2 text-sm text-ink-soft">You&apos;re signed in as {viewer.email}, but an administrator hasn&apos;t given you access yet.</p>
          <div className="mt-6"><SignOutLink /></div>
        </div>
      </div>
    );
  return (
    <LiveShell name={viewer.name} email={viewer.email} roles={viewer.roles} mfa={viewer.aal === "aal2"}>
      {children}
    </LiveShell>
  );
}

function ShellSkeleton() {
  return (
    <div className="min-h-dvh bg-[#F3F8F7] lg:grid lg:grid-cols-[264px_1fr]">
      <div className="hidden bg-teal-950 lg:block" />
      <div className="grid content-start gap-3 p-6">{[0, 1, 2].map((i) => <div key={i} className="h-24 animate-pulse rounded-2xl bg-white" />)}</div>
    </div>
  );
}
