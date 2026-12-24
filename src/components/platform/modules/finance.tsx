"use client";

import { useMemo, useState } from "react";
import { HandCoins, Plus, Receipt, School, TrendingUp, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { monthlyCostTrend } from "@/lib/domain/logic";
import { EXPENSE_CATEGORIES, type Contribution, type Expense, type ExpenseCategory } from "@/lib/domain/types";
import { fmtDate, today, useLookup, useMetrics } from "@/lib/hooks";
import { inr, cn } from "@/lib/utils";
import { Choice, EmptyState, ExportButton, F, Modal, report, Segmented, Stat, TextInput } from "../kit";
import { PageHeader } from "../ui";

function ExpenseForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const schools = useStore((s) => s.schools);
  const suppliers = useStore((s) => s.suppliers);
  const add = useStore((s) => s.addExpense);
  const [f, setF] = useState<Omit<Expense, "id">>({ date: today(), category: "Transport", amount: 0, description: "", schoolId: null, supplierId: null, fundingSource: "Operating funds" });
  return (
    <Modal open={open} onClose={onClose} title="Record expense" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => report(add(f), "Expense recorded") && onClose()}>Save expense</Button></>}>
      <div className="grid gap-4">
        <div className="grid grid-cols-2 gap-3">
          <F label="Date"><TextInput type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></F>
          <F label="Amount (₹)"><TextInput type="number" inputMode="decimal" min={0} value={f.amount || ""} onChange={(e) => setF({ ...f, amount: Number(e.target.value) })} /></F>
        </div>
        <F label="Category"><Choice value={f.category} onChange={(v) => setF({ ...f, category: v as ExpenseCategory })} options={EXPENSE_CATEGORIES.map((c) => ({ value: c, label: c }))} /></F>
        <F label="Description"><TextInput value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></F>
        <div className="grid grid-cols-2 gap-3">
          <F label="School (optional)"><Choice value={f.schoolId ?? ""} onChange={(v) => setF({ ...f, schoolId: v || null })} placeholder="All schools" options={schools.map((s) => ({ value: s.id, label: s.name }))} /></F>
          <F label="Supplier (optional)"><Choice value={f.supplierId ?? ""} onChange={(v) => setF({ ...f, supplierId: v || null })} placeholder="None" options={suppliers.map((s) => ({ value: s.id, label: s.name }))} /></F>
        </div>
        <F label="Funding source"><TextInput value={f.fundingSource} onChange={(e) => setF({ ...f, fundingSource: e.target.value })} /></F>
      </div>
    </Modal>
  );
}

function ContributionForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const add = useStore((s) => s.addContribution);
  const [f, setF] = useState<Omit<Contribution, "id">>({ date: today(), type: "Cash", source: "", amount: 0, description: "" });
  return (
    <Modal open={open} onClose={onClose} title="Record contribution" description="Cash or in kind. Do not publish tax benefit claims until confirmed." footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => report(add(f), "Contribution recorded") && onClose()}>Save</Button></>}>
      <div className="grid gap-4">
        <div className="grid grid-cols-2 gap-3">
          <F label="Date"><TextInput type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></F>
          <F label="Type"><Choice value={f.type} onChange={(v) => setF({ ...f, type: v as Contribution["type"] })} options={[{ value: "Cash", label: "Cash" }, { value: "In-kind", label: "In-kind" }]} /></F>
        </div>
        <F label="Source"><TextInput value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })} placeholder="e.g. Corporate partner" /></F>
        <F label="Amount / value (₹)"><TextInput type="number" min={0} value={f.amount || ""} onChange={(e) => setF({ ...f, amount: Number(e.target.value) })} /></F>
        <F label="Description"><TextInput value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></F>
      </div>
    </Modal>
  );
}

export function FinanceModule() {
  const expenses = useStore((s) => s.expenses);
  const contributions = useStore((s) => s.contributions);
  const deliveries = useStore((s) => s.deliveries);
  const suppliers = useStore((s) => s.suppliers);
  const lookup = useLookup();
  const m = useMetrics();
  const [tab, setTab] = useState<"expenses" | "contributions" | "trend">("expenses");
  const [cat, setCat] = useState("");
  const [sup, setSup] = useState("");
  const [fund, setFund] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [addExp, setAddExp] = useState(false);
  const [addCon, setAddCon] = useState(false);

  const funds = [...new Set(expenses.map((e) => e.fundingSource))];
  const filtered = useMemo(
    () =>
      expenses
        .filter((e) => (!cat || e.category === cat) && (!sup || e.supplierId === sup) && (!fund || e.fundingSource === fund) && (!from || e.date >= from) && (!to || e.date <= to))
        .sort((a, b) => b.date.localeCompare(a.date)),
    [expenses, cat, sup, fund, from, to],
  );
  const filteredTotal = filtered.reduce((s, e) => s + e.amount, 0);
  const byCat = EXPENSE_CATEGORIES.map((c) => ({ c, v: expenses.filter((e) => e.category === c).reduce((s, e) => s + e.amount, 0) })).filter((x) => x.v > 0);
  const maxCat = Math.max(1, ...byCat.map((x) => x.v));
  const trend = monthlyCostTrend(expenses, deliveries);

  return (
    <>
      <PageHeader
        title="Finance & cost tracking"
        description="Operational records for sustainability reporting, not a replacement for statutory accounts."
        actions={
          <>
            <ExportButton filename="expenses.csv" rows={() => filtered.map((e) => ({ date: e.date, category: e.category, amount: e.amount, description: e.description, school: lookup.school(e.schoolId)?.name ?? "", supplier: lookup.supplier(e.supplierId)?.name ?? "", funding_source: e.fundingSource }))} />
            {tab === "contributions" ? <Button size="sm" onClick={() => setAddCon(true)}><Plus /> Contribution</Button> : <Button size="sm" onClick={() => setAddExp(true)}><Plus /> Expense</Button>}
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Cost per breakfast" value={m.costPerBreakfast ? inr(Math.round(m.costPerBreakfast * 10) / 10).replace(".00", "") : "Not set"} hint={`${inr(m.totalExpenditure)} ÷ ${m.delivered} delivered`} tone="brand" icon={TrendingUp} />
        <Stat label="Total expenditure" value={inr(m.totalExpenditure)} icon={Wallet} />
        <Stat label="Cost per school" value={m.costPerSchool ? inr(Math.round(m.costPerSchool)) : "Not set"} hint={`${m.schoolsServed} schools served`} icon={School} />
        <Stat label="Donated food value" value={inr(m.donatedValue)} hint="Quantity × agreed unit value" icon={HandCoins} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_340px]">
        <div>
          <Segmented className="mb-3" value={tab} onChange={setTab} options={[{ value: "expenses", label: "Expenses", count: expenses.length }, { value: "contributions", label: "Contributions", count: contributions.length }, { value: "trend", label: "Monthly trend" }]} />

          {tab === "expenses" && (
            <>
              <div className="mb-3 grid grid-cols-2 gap-2 md:grid-cols-5">
                <Choice value={cat} onChange={setCat} placeholder="All categories" options={EXPENSE_CATEGORIES.map((c) => ({ value: c, label: c }))} />
                <Choice value={sup} onChange={setSup} placeholder="All suppliers" options={suppliers.map((s) => ({ value: s.id, label: s.name }))} />
                <Choice value={fund} onChange={setFund} placeholder="All funding" options={funds.map((f) => ({ value: f, label: f }))} />
                <TextInput type="date" aria-label="From date" value={from} onChange={(e) => setFrom(e.target.value)} />
                <TextInput type="date" aria-label="To date" value={to} onChange={(e) => setTo(e.target.value)} />
              </div>
              {filtered.length === 0 ? <EmptyState title="No expenses match these filters" /> : (
                <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-line">
                  <ul className="divide-y divide-line">
                    {filtered.map((e) => (
                      <li key={e.id} className="flex items-center gap-3 px-4 py-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-600"><Receipt className="size-4" /></span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-teal-950">{e.description}</span>
                          <span className="block truncate text-xs text-ink-soft">{fmtDate(e.date)} · {e.category} · {e.fundingSource}</span>
                        </span>
                        <span className="font-bold tabular-nums text-teal-950">{inr(e.amount)}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex justify-between border-t border-line bg-[#F7FBFA] px-4 py-3 text-sm font-semibold"><span>Total ({filtered.length})</span><span>{inr(filteredTotal)}</span></div>
                </div>
              )}
            </>
          )}

          {tab === "contributions" && (
            <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-line">
              <ul className="divide-y divide-line">
                {contributions.map((c) => (
                  <li key={c.id} className="flex items-center gap-3 px-4 py-3">
                    <span className={cn("rounded-full px-2.5 py-1 text-xs font-bold", c.type === "Cash" ? "bg-green-50 text-green-800" : "bg-sun-100 text-sun-600")}>{c.type}</span>
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{c.source}</span><span className="block truncate text-xs text-ink-soft">{fmtDate(c.date)} · {c.description}</span></span>
                    <span className="font-bold tabular-nums">{inr(c.amount)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {tab === "trend" && (
            <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-line">
              <table className="w-full text-sm">
                <thead className="bg-[#F7FBFA] text-xs uppercase tracking-wide text-ink-soft"><tr><th className="px-4 py-3 text-left">Month</th><th className="px-4 py-3 text-right">Spend</th><th className="px-4 py-3 text-right">Delivered</th><th className="px-4 py-3 text-right">Cost / breakfast</th></tr></thead>
                <tbody className="divide-y divide-line">
                  {trend.map((t) => (
                    <tr key={t.month}><td className="px-4 py-3 font-semibold">{new Date(t.month + "-01").toLocaleDateString("en-IN", { month: "short", year: "numeric" })}</td><td className="px-4 py-3 text-right tabular-nums">{inr(t.spend)}</td><td className="px-4 py-3 text-right tabular-nums">{t.delivered}</td><td className="px-4 py-3 text-right font-bold tabular-nums">{t.cpb ? `₹${t.cpb.toFixed(1)}` : "Not set"}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <aside className="grid content-start gap-4">
          <div className="rounded-2xl bg-white p-5 ring-1 ring-line">
            <p className="font-bold text-teal-950">Spend by category</p>
            <ul className="mt-4 grid gap-3">
              {byCat.map((x) => (
                <li key={x.c} className="text-sm">
                  <div className="flex justify-between"><span>{x.c}</span><span className="font-semibold tabular-nums">{inr(x.v)}</span></div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-teal-50"><div className="h-full rounded-full bg-teal-500" style={{ width: `${(x.v / maxCat) * 100}%` }} /></div>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-teal-50 p-5 text-sm text-ink-soft ring-1 ring-teal-100">
            <p className="font-bold text-teal-950">How we calculate</p>
            <p className="mt-2"><strong>Cost per breakfast</strong> = total relevant operating cost ÷ breakfasts confirmed delivered.</p>
            <p className="mt-1"><strong>Cost per school</strong> = total allocated expenditure ÷ schools supported.</p>
            <p className="mt-1"><strong>Donation value</strong> = quantity donated × agreed unit value.</p>
          </div>
        </aside>
      </div>

      <ExpenseForm key={`e${addExp}`} open={addExp} onClose={() => setAddExp(false)} />
      <ContributionForm key={`c${addCon}`} open={addCon} onClose={() => setAddCon(false)} />
    </>
  );
}
