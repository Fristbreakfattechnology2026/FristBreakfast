"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Mail, MapPin, Pencil, Phone, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/primitives";
import { useStore } from "@/lib/store";
import { SUPPLY_TYPES, type PurchaseOrder, type Supplier, type SupplyType } from "@/lib/domain/types";
import { fmtDate, useLookup } from "@/lib/hooks";
import { inr, cn } from "@/lib/utils";
import { Choice, EmptyState, ExportButton, F, Modal, report, Segmented, TextInput } from "../kit";
import { PageHeader } from "../ui";

const supplyLabel: Record<SupplyType, string> = { paid: "Paid supply", discounted: "Discounted", donation: "Donation" };
const supplyTone: Record<SupplyType, "neutral" | "sun" | "success"> = { paid: "neutral", discounted: "sun", donation: "success" };

type Draft = Omit<Supplier, "id"> & { id?: string };
const blank = (): Draft => ({ name: "", contact: "", phone: "", email: "", location: "", supplyType: "paid", deliveryTerms: "", paymentStatus: "Up to date", products: [] });

function SupplierForm({ initial, onClose }: { initial: Draft | null; onClose: () => void }) {
  const products = useStore((s) => s.products);
  const save = useStore((s) => s.saveSupplier);
  const [f, setF] = useState<Draft>(initial ?? blank());
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setF((x) => ({ ...x, [k]: v }));
  return (
    <Modal open={!!initial} onClose={onClose} title={f.id ? "Edit supplier" : "Add supplier"} wide footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => report(save(f), "Supplier saved") && onClose()}>Save supplier</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <F label="Supplier name"><TextInput value={f.name} onChange={(e) => set("name", e.target.value)} /></F>
        <F label="Contact person"><TextInput value={f.contact} onChange={(e) => set("contact", e.target.value)} /></F>
        <F label="Phone"><TextInput type="tel" value={f.phone} onChange={(e) => set("phone", e.target.value)} /></F>
        <F label="Email"><TextInput type="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></F>
        <F label="Location"><TextInput value={f.location} onChange={(e) => set("location", e.target.value)} /></F>
        <F label="Supply type"><Choice value={f.supplyType} onChange={(v) => set("supplyType", v as SupplyType)} options={SUPPLY_TYPES.map((t) => ({ value: t, label: supplyLabel[t] }))} /></F>
        <F label="Delivery terms"><TextInput value={f.deliveryTerms} onChange={(e) => set("deliveryTerms", e.target.value)} /></F>
        <F label="Payment status"><Choice value={f.paymentStatus} onChange={(v) => set("paymentStatus", v as Draft["paymentStatus"])} options={["Up to date", "Pending", "Overdue"].map((x) => ({ value: x, label: x }))} /></F>
        <div className="grid gap-2 sm:col-span-2">
          <p className="text-sm font-semibold">Products supplied · quoted vs agreed price (₹)</p>
          {f.products.map((p, i) => (
            <div key={i} className="grid grid-cols-[1fr_80px_80px_44px] gap-2">
              <Choice value={p.productId} onChange={(v) => set("products", f.products.map((x, j) => (j === i ? { ...x, productId: v } : x)))} options={products.map((x) => ({ value: x.id, label: x.name }))} />
              <TextInput type="number" aria-label="Quoted price" value={p.quotedPrice} onChange={(e) => set("products", f.products.map((x, j) => (j === i ? { ...x, quotedPrice: Number(e.target.value) } : x)))} />
              <TextInput type="number" aria-label="Agreed price" value={p.agreedPrice} onChange={(e) => set("products", f.products.map((x, j) => (j === i ? { ...x, agreedPrice: Number(e.target.value) } : x)))} />
              <Button variant="ghost" size="icon" aria-label="Remove" onClick={() => set("products", f.products.filter((_, j) => j !== i))}><Trash2 /></Button>
            </div>
          ))}
          <Button variant="secondary" size="sm" className="justify-self-start" onClick={() => set("products", [...f.products, { productId: products[0]?.id ?? "", quotedPrice: 0, agreedPrice: 0 }])}><Plus /> Add product</Button>
        </div>
      </div>
    </Modal>
  );
}

function POForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const suppliers = useStore((s) => s.suppliers);
  const products = useStore((s) => s.products);
  const createPO = useStore((s) => s.createPO);
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id ?? "");
  const sup = suppliers.find((s) => s.id === supplierId);
  const [kind, setKind] = useState<SupplyType>(sup?.supplyType ?? "paid");
  const [items, setItems] = useState<PurchaseOrder["items"]>([]);
  const priceFor = (pid: string) => sup?.products.find((p) => p.productId === pid);
  const addItem = () => {
    const pid = sup?.products[0]?.productId ?? products[0]?.id ?? "";
    const pr = priceFor(pid);
    setItems((x) => [...x, { productId: pid, qty: 100, unitPrice: kind === "donation" ? 0 : pr?.agreedPrice ?? 0, marketPrice: pr?.quotedPrice ?? 0 }]);
  };
  const total = items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
  const market = items.reduce((s, i) => s + i.qty * i.marketPrice, 0);

  return (
    <Modal open={open} onClose={onClose} title="New purchase request" description="Purchased, discounted and donated supply are recorded separately for true cost per breakfast." wide footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => { if (report(createPO({ supplierId, kind, items }), "Purchase request created")) { setItems([]); onClose(); } }}>Create request</Button></>}>
      <div className="grid gap-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <F label="Supplier"><Choice value={supplierId} onChange={(v) => { setSupplierId(v); setKind(suppliers.find((s) => s.id === v)?.supplyType ?? "paid"); setItems([]); }} options={suppliers.map((s) => ({ value: s.id, label: s.name }))} /></F>
          <F label="Supply type"><Choice value={kind} onChange={(v) => setKind(v as SupplyType)} options={SUPPLY_TYPES.map((t) => ({ value: t, label: supplyLabel[t] }))} /></F>
        </div>
        <div className="grid gap-2">
          <div className="hidden grid-cols-[1fr_80px_90px_90px_44px] gap-2 text-xs font-semibold text-ink-soft sm:grid"><span>Product</span><span>Qty</span><span>Unit price</span><span>Market price</span><span /></div>
          {items.map((it, i) => (
            <div key={i} className="grid grid-cols-2 gap-2 rounded-xl bg-[#F3F8F7] p-2 sm:grid-cols-[1fr_80px_90px_90px_44px] sm:bg-transparent sm:p-0">
              <Choice className="col-span-2 sm:col-span-1" value={it.productId} onChange={(v) => setItems(items.map((x, j) => (j === i ? { ...x, productId: v, unitPrice: kind === "donation" ? 0 : priceFor(v)?.agreedPrice ?? x.unitPrice, marketPrice: priceFor(v)?.quotedPrice ?? x.marketPrice } : x)))} options={products.map((p) => ({ value: p.id, label: p.name }))} />
              <TextInput type="number" aria-label="Quantity" value={it.qty} onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, qty: Number(e.target.value) } : x)))} />
              <TextInput type="number" aria-label="Unit price" disabled={kind === "donation"} value={it.unitPrice} onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, unitPrice: Number(e.target.value) } : x)))} />
              <TextInput type="number" aria-label="Market price" value={it.marketPrice} onChange={(e) => setItems(items.map((x, j) => (j === i ? { ...x, marketPrice: Number(e.target.value) } : x)))} />
              <Button variant="ghost" size="icon" aria-label="Remove" onClick={() => setItems(items.filter((_, j) => j !== i))}><Trash2 /></Button>
            </div>
          ))}
          <Button variant="secondary" size="sm" className="justify-self-start" onClick={addItem}><Plus /> Add item</Button>
        </div>
        {items.length > 0 && (
          <div className="grid grid-cols-2 gap-2 rounded-xl bg-teal-50 p-4 text-sm">
            <span>Amount payable</span><strong className="text-right">{inr(total)}</strong>
            <span>Market value</span><strong className="text-right">{inr(market)}</strong>
            <span>Saving / donated value</span><strong className="text-right text-green-700">{inr(market - total)}</strong>
          </div>
        )}
      </div>
    </Modal>
  );
}

export function SuppliersModule() {
  const suppliers = useStore((s) => s.suppliers);
  const pos = useStore((s) => s.purchaseOrders);
  const products = useStore((s) => s.products);
  const advance = useStore((s) => s.advancePO);
  const lookup = useLookup();
  const [tab, setTab] = useState<"orders" | "suppliers" | "compare">("orders");
  const [editing, setEditing] = useState<Draft | null>(null);
  const [newPO, setNewPO] = useState(false);

  const orders = useMemo(() => [...pos].sort((a, b) => b.createdAt.localeCompare(a.createdAt)), [pos]);
  const nextLabel = (po: PurchaseOrder) => {
    const flow = po.kind === "donation" ? ["Requested", "Ordered", "Received"] : ["Requested", "Quoted", "Ordered", "Received", "Paid"];
    const n = flow[flow.indexOf(po.status) + 1];
    return n ? { Quoted: "Record quotation", Ordered: "Mark ordered", Received: "Record goods received", Paid: "Record payment" }[n] : null;
  };

  return (
    <>
      <PageHeader
        title="Suppliers & procurement"
        description="Distinguish purchased, discounted and donated supply to calculate the true cost of each breakfast."
        actions={
          <>
            <ExportButton filename="purchase-orders.csv" rows={() => pos.map((p) => ({ id: p.id, supplier: lookup.supplier(p.supplierId)?.name, type: p.kind, status: p.status, amount: p.items.reduce((s, i) => s + i.qty * i.unitPrice, 0), market_value: p.items.reduce((s, i) => s + i.qty * i.marketPrice, 0), invoice: p.invoiceNo, created: p.createdAt }))} />
            {tab === "suppliers" ? <Button size="sm" onClick={() => setEditing(blank())}><Plus /> Add supplier</Button> : <Button size="sm" onClick={() => setNewPO(true)}><Plus /> Purchase request</Button>}
          </>
        }
      />
      <Segmented className="mb-4" value={tab} onChange={setTab} options={[{ value: "orders", label: "Purchase orders", count: pos.filter((p) => !["Paid"].includes(p.status) && !(p.kind === "donation" && p.status === "Received")).length }, { value: "suppliers", label: "Suppliers", count: suppliers.length }, { value: "compare", label: "Price comparison" }]} />

      {tab === "orders" && (orders.length === 0 ? <EmptyState title="No purchase orders" /> : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {orders.map((po) => {
            const amount = po.items.reduce((s, i) => s + i.qty * i.unitPrice, 0);
            const market = po.items.reduce((s, i) => s + i.qty * i.marketPrice, 0);
            const label = nextLabel(po);
            return (
              <li key={po.id} className="rounded-2xl bg-white p-5 ring-1 ring-line">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-bold text-teal-950">{lookup.supplier(po.supplierId)?.name}</p>
                    <p className="text-xs text-ink-soft">{po.id} · {fmtDate(po.createdAt)} {po.invoiceNo && `· ${po.invoiceNo}`}</p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge tone={supplyTone[po.kind]}>{supplyLabel[po.kind]}</Badge>
                    <span className="text-xs font-semibold text-ink-soft">{po.status}</span>
                  </div>
                </div>
                <ul className="mt-3 grid gap-1 text-sm">
                  {po.items.map((i, k) => (
                    <li key={k} className="flex justify-between"><span>{i.qty} × {lookup.product(i.productId)?.name}</span><span className="tabular-nums text-ink-soft">{i.unitPrice ? `${inr(i.unitPrice)}/u` : "donated"}</span></li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-[#F3F8F7] px-3 py-2 text-sm">
                  <span className="text-ink-soft">Payable <strong className="text-teal-950">{inr(amount)}</strong></span>
                  <span className="text-ink-soft">Value <strong className="text-teal-950">{inr(market)}</strong></span>
                </div>
                {/* progress dots */}
                <div className="mt-3 flex items-center gap-1">
                  {(po.kind === "donation" ? ["Requested", "Ordered", "Received"] : ["Requested", "Quoted", "Ordered", "Received", "Paid"]).map((st, k, arr) => (
                    <span key={st} className={cn("h-1.5 flex-1 rounded-full", arr.indexOf(po.status) >= k ? "bg-teal-500" : "bg-teal-100")} title={st} />
                  ))}
                </div>
                {label && (
                  <Button size="sm" variant={po.status === "Received" ? "accent" : "secondary"} className="mt-4 w-full" onClick={() => report(advance(po.id, po.status === "Received" ? `INV-${po.id.slice(-4)}` : undefined), label === "Record goods received" ? "Goods received — stock updated" : label === "Record payment" ? "Payment recorded — expense added to finance" : "Order updated")}>
                    {label} <ArrowRight />
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      ))}

      {tab === "suppliers" && (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {suppliers.map((s) => (
            <li key={s.id} className="rounded-2xl bg-white p-5 ring-1 ring-line">
              <div className="flex items-start justify-between gap-2">
                <p className="font-bold text-teal-950">{s.name}</p>
                <Badge tone={supplyTone[s.supplyType]}>{supplyLabel[s.supplyType]}</Badge>
              </div>
              <div className="mt-3 grid gap-1.5 text-sm text-ink-soft">
                <p className="flex items-center gap-2"><MapPin className="size-4 text-teal-500" />{s.location}</p>
                <p className="flex items-center gap-2"><Phone className="size-4 text-teal-500" />{s.contact} · {s.phone}</p>
                <p className="flex items-center gap-2"><Mail className="size-4 text-teal-500" />{s.email}</p>
              </div>
              <p className="mt-3 text-xs text-ink-soft">{s.deliveryTerms}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className={cn("text-xs font-bold", s.paymentStatus === "Up to date" ? "text-green-700" : "text-amber-700")}>Payments: {s.paymentStatus}</span>
                <Button size="sm" variant="ghost" onClick={() => setEditing(s)}><Pencil /> Edit</Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {tab === "compare" && (
        <div className="grid gap-3">
          {products.filter((p) => p.active).map((p) => {
            const offers = suppliers.flatMap((s) => s.products.filter((x) => x.productId === p.id).map((x) => ({ s, ...x })));
            const best = Math.min(...offers.map((o) => o.agreedPrice));
            return (
              <div key={p.id} className="rounded-2xl bg-white p-4 ring-1 ring-line">
                <p className="font-bold text-teal-950">{p.name}</p>
                {offers.length === 0 ? <p className="mt-1 text-sm text-ink-soft">No supplier prices recorded.</p> : (
                  <ul className="mt-2 divide-y divide-line">
                    {offers.map((o) => (
                      <li key={o.s.id} className="flex items-center justify-between gap-2 py-2 text-sm">
                        <span className="flex items-center gap-2">{o.s.name}{o.agreedPrice === best && <Badge tone="success">Best</Badge>}</span>
                        <span className="tabular-nums"><span className="text-ink-soft line-through">{inr(o.quotedPrice)}</span> <strong>{inr(o.agreedPrice)}</strong></span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      )}

      <SupplierForm key={editing?.id ?? (editing ? "new" : "none")} initial={editing} onClose={() => setEditing(null)} />
      <POForm key={String(newPO)} open={newPO} onClose={() => setNewPO(false)} />
    </>
  );
}
