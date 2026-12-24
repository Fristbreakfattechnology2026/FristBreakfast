import Link from "next/link";
import { Lock } from "lucide-react";

export function NoAccess() {
  return (
    <div className="grid place-items-center rounded-3xl bg-white px-6 py-16 text-center ring-1 ring-line">
      <span className="grid size-14 place-items-center rounded-2xl bg-orange-50 text-orange-700"><Lock className="size-6" /></span>
      <h2 className="mt-5 text-xl font-bold text-teal-950">You don&apos;t have access to this area</h2>
      <p className="mt-2 max-w-sm text-sm text-ink-soft">Your role can&apos;t open this module. Ask a Super Admin if you need access.</p>
      <Link href="/platform" className="mt-6 text-sm font-semibold text-teal-700">Back to dashboard</Link>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="grid gap-3">
      <div className="h-9 w-48 animate-pulse rounded-xl bg-white" />
      {[0, 1, 2, 3].map((i) => <div key={i} className="h-20 animate-pulse rounded-2xl bg-white" />)}
    </div>
  );
}

export function LoadError({ what }: { what: string }) {
  return (
    <div className="rounded-2xl bg-orange-50 p-6 text-sm text-orange-900 ring-1 ring-orange-200">
      We couldn&apos;t load {what} from the database. Refresh the page; if it keeps happening, tell your administrator.
    </div>
  );
}
