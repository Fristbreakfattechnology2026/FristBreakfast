"use client";

import { useMemo } from "react";
import { useStore } from "./store";
import { monthlyCostTrend, stockLevels, upcomingShortages } from "./domain/logic";
import type { NotificationKey } from "./domain/types";
import { fmtDate, today } from "./hooks";

export type Alert = { id: string; key: NotificationKey; tone: "info" | "warning" | "danger"; title: string; meta: string; href: string };

/** Rule-based alerts (PDF §7). Each rule respects its notification toggle in Settings. */
export function useAlerts(): Alert[] {
  const s = useStore();
  return useMemo(() => {
    const out: Alert[] = [];
    const on = s.settings.notifications;
    const t = today();
    const schoolName = (id: string) => s.schools.find((x) => x.id === id)?.name ?? "School";

    if (on.request_submitted)
      for (const r of s.requests.filter((r) => r.status === "Submitted"))
        out.push({ id: `rq-${r.id}`, key: "request_submitted", tone: "info", title: "New breakfast request to review", meta: `${schoolName(r.schoolId)} · ${r.qty} breakfasts`, href: "/platform/demo/requests" });

    if (on.stock_low) {
      const stock = stockLevels(s.txs);
      for (const sh of upcomingShortages(s.requests, s.packages, stock).filter((x) => x.shortage > 0)) {
        const p = s.products.find((x) => x.id === sh.productId);
        out.push({ id: `st-${sh.productId}`, key: "stock_low", tone: "danger", title: `${p?.name ?? "Item"} short by ${sh.shortage}`, meta: `Need ${sh.need} for open requests · ${sh.have} in stock`, href: "/platform/demo/products" });
      }
    }

    if (on.confirmation_missing)
      for (const d of s.deliveries.filter((d) => d.status === "Dispatched" && !d.confirmedAt && d.date <= t))
        out.push({ id: `cf-${d.id}`, key: "confirmation_missing", tone: "warning", title: "Delivery confirmation missing", meta: `${schoolName(d.schoolId)} · ${fmtDate(d.date)}`, href: "/platform/demo/deliveries" });

    if (on.packing_reminder)
      for (const a of s.activities.filter((a) => !a.notified && a.date >= t && a.assignments.length))
        out.push({ id: `pk-${a.id}`, key: "packing_reminder", tone: "info", title: "Volunteer reminder not sent", meta: `${a.title} · ${fmtDate(a.date)}`, href: "/platform/demo/volunteers" });

    if (on.payment_outstanding)
      for (const po of s.purchaseOrders.filter((p) => p.status === "Received" && p.kind !== "donation")) {
        const amt = po.items.reduce((a, i) => a + i.qty * i.unitPrice, 0);
        out.push({ id: `py-${po.id}`, key: "payment_outstanding", tone: "warning", title: "Supplier payment outstanding", meta: `${s.suppliers.find((x) => x.id === po.supplierId)?.name} · ₹${amt.toLocaleString("en-IN")}`, href: "/platform/demo/suppliers" });
      }

    if (on.cost_spike) {
      const trend = monthlyCostTrend(s.expenses, s.deliveries).filter((m) => m.cpb !== null);
      if (trend.length >= 2) {
        const [prev, cur] = trend.slice(-2);
        const rise = ((cur.cpb! - prev.cpb!) / prev.cpb!) * 100;
        if (rise > s.settings.costSpikeThreshold)
          out.push({ id: "cost-spike", key: "cost_spike", tone: "danger", title: `Cost per breakfast up ${rise.toFixed(0)}%`, meta: `₹${prev.cpb!.toFixed(1)} → ₹${cur.cpb!.toFixed(1)}`, href: "/platform/demo/finance" });
      }
    }
    return out;
  }, [s]);
}
