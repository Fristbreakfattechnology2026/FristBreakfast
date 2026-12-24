"use client";

import { useMemo } from "react";
import { useStore } from "./store";
import { computeMetrics, stockLevels, type Period } from "./domain/logic";

export function useStock() {
  const txs = useStore((s) => s.txs);
  return useMemo(() => stockLevels(txs), [txs]);
}

export function useMetrics(period?: Period) {
  const s = useStore();
  return useMemo(
    () =>
      computeMetrics({
        schools: s.schools,
        requests: s.requests,
        batches: s.batches,
        deliveries: s.deliveries,
        expenses: s.expenses,
        contributions: s.contributions,
        txs: s.txs,
        activities: s.activities,
        feedback: s.feedback,
        period,
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [s.schools, s.requests, s.batches, s.deliveries, s.expenses, s.contributions, s.txs, s.activities, s.feedback, period?.from, period?.to],
  );
}

export function useLookup() {
  const schools = useStore((s) => s.schools);
  const products = useStore((s) => s.products);
  const volunteers = useStore((s) => s.volunteers);
  const suppliers = useStore((s) => s.suppliers);
  const packages = useStore((s) => s.packages);
  return useMemo(
    () => ({
      school: (id: string | null) => schools.find((x) => x.id === id),
      product: (id: string) => products.find((x) => x.id === id),
      volunteer: (id: string | null) => volunteers.find((x) => x.id === id),
      supplier: (id: string | null) => suppliers.find((x) => x.id === id),
      pkg: (id: string) => packages.find((x) => x.id === id),
    }),
    [schools, products, volunteers, suppliers, packages],
  );
}

export const fmtDate = (iso: string | null | undefined) =>
  iso ? new Date(iso.length === 10 ? iso + "T00:00:00" : iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }) : "Not set";
export const fmtDateTime = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "Not set";
export const today = () => new Date().toISOString().slice(0, 10);
