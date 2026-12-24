"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AlertTriangle, Apple, PackagePlus, Pencil, Plus, Scale, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { expiringSoon, upcomingShortages } from "@/lib/domain/logic";
import { PRODUCT_CATEGORIES, type BreakfastPackage, type Product, type ProductCategory } from "@/lib/domain/types";
import { fmtDate, fmtDateTime, useLookup, useStock } from "@/lib/hooks";
import { inr } from "@/lib/utils";
import { Choice, EmptyState, ExportButton, F, Modal, Progress, report, Segmented, TextInput, Toggle } from "../kit";
import { PageHeader } from "../ui";
import { cn } from "@/lib/utils";

type Draft = Omit<Product, "id"> & { id?: string };
const blank = (): Draft => ({ name: "", category: "Fruits", supplierId: null, unit: "pc", unitCost: 0, expiry: null, storage: "", allergens: "", specs: "", active: true });

function ProductForm({ initial, onClose }: { initial: Draft | null; onClose: () => void }) {
  const suppliers = useStore((s) => s.suppliers);
  const save = useStore((s) => s.saveProduct);
  const [f, setF] = useState<Draft>(initial ?? blank());
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setF((x) => ({ ...x, [k]: v }));
  return (
    <Modal open={!!initial} onClose={onClose} title={f.id ? "Edit product" : "Add product"} wide footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => report(save(f), "Product saved") && onClose()}>Save product</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <F label="Product name"><TextInput value={f.name} onChange={(e) => set("name", e.target.value)} /></F>
        <F label="Category"><Choice value={f.category} onChange={(v) => set("category", v as ProductCategory)} options={PRODUCT_CATEGORIES.map((c) => ({ value: c, label: c }))} /></F>
        <F label="Supplier"><Choice value={f.supplierId ?? ""} onChange={(v) => set("supplierId", v || null)} placeholder="None" options={suppliers.map((s) => ({ value: s.id, label: s.name }))} /></F>
        <div className="grid grid-cols-2 gap-3">
          <F label="Unit"><TextInput value={f.unit} onChange={(e) => set("unit", e.target.value)} /></F>
          <F label="Unit cost (₹)"><TextInput type="number" step="0.5" min={0} value={f.unitCost} onChange={(e) => set("unitCost", Number(e.target.value))} /></F>
        </div>
        <F label="Expiry date (if relevant)"><TextInput type="date" value={f.expiry ?? ""} onChange={(e) => set("expiry", e.target.value || null)} /></F>
        <F label="Storage requirements"><TextInput value={f.storage} onChange={(e) => set("storage", e.target.value)} /></F>
        <F label="Allergen information"><TextInput value={f.allergens} onChange={(e) => set("allergens", e.target.value)} /></F>
        <F label="Product specifications"><TextInput value={f.specs} onChange={(e) => set("specs", e.target.value)} /></F>
        <div className="flex items-center justify-between rounded-xl bg-[#F3F8F7] px-4 py-3 sm:col-span-2">
          <span className="text-sm font-semibold">Active product</span>
          <Toggle checked={f.active} onChange={(v) => set("active", v)} label="Active product" />
        </div>
      </div>
    </Modal>
  );
}

function PackageEditor({ pkg, onClose }: { pkg: BreakfastPackage | null; onClose: () => void }) {
  const allProducts = useStore((s) => s.products);
  const products = useMemo(() => allProducts.filter((p) => p.active), [allProducts]);
  const save = useStore((s) => s.savePackage);
  const [f, setF] = useState<BreakfastPackage | null>(pkg);
  if (!f) return null;
  return (
    <Modal open={!!pkg} onClose={onClose} title={pkg?.name ? "Edit breakfast package" : "New breakfast package"} description="Packages are data, not code. Add regional variants any time." footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => { if (!f.name.trim() || !f.items.length) return report({ ok: false, error: "Name the package and add at least one item." }, ""); save(f); report({ ok: true }, "Package saved"); onClose(); }}>Save package</Button></>}>
      <div className="grid gap-4">
        <div className="grid grid-cols-2 gap-3">
          <F label="Package name"><TextInput value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></F>
          <F label="Region"><TextInput value={f.region} onChange={(e) => setF({ ...f, region: e.target.value })} /></F>
        </div>
        <p className="text-sm font-semibold">Items per package</p>
        <ul className="grid gap-2">
          {f.items.map((it, i) => (
            <li key={i} className="grid grid-cols-[1fr_80px_44px] gap-2">
              <Choice value={it.productId} onChange={(v) => setF({ ...f, items: f.items.map((x, j) => (j === i ? { ...x, productId: v } : x)) })} options={products.map((p) => ({ value: p.id, label: p.name }))} />
              <TextInput type="number" min={1} value={it.qty} onChange={(e) => setF({ ...f, items: f.items.map((x, j) => (j === i ? { ...x, qty: Number(e.target.value) } : x)) })} />
              <Button variant="ghost" size="icon" aria-label="Remove item" onClick={() => setF({ ...f, items: f.items.filter((_, j) => j !== i) })}><Trash2 /></Button>
            </li>
          ))}
        </ul>
        <Button variant="secondary" size="sm" className="justify-self-start" onClick={() => setF({ ...f, items: [...f.items, { productId: products[0]?.id ?? "", qty: 1 }] })}><Plus /> Add item</Button>
        <div className="flex items-center justify-between rounded-xl bg-[#F3F8F7] px-4 py-3">
          <span className="text-sm font-semibold">Active</span>
          <Toggle checked={f.active} onChange={(v) => setF({ ...f, active: v })} label="Active package" />
        </div>
      </div>
    </Modal>
  );
}

function AdjustModal({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const adjust = useStore((s) => s.adjustStock);
  const [qty, setQty] = useState(0);
  const [reason, setReason] = useState("Stock count correction");
  if (!product) return null;
  return (
    <Modal open={!!product} onClose={onClose} title={`Adjust stock: ${product.name}`} description="Use negative numbers to remove stock." footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => { if (!qty) return; adjust(product.id, qty, reason); report({ ok: true }, "Stock adjusted"); onClose(); }}>Save adjustment</Button></>}>
      <div className="grid gap-4">
        <F label="Quantity change"><TextInput type="number" value={qty} onChange={(e) => setQty(Number(e.target.value))} /></F>
        <F label="Reason"><TextInput value={reason} onChange={(e) => setReason(e.target.value)} /></F>
      </div>
    </Modal>
  );
}

export function ProductsModule() {
  const products = useStore((s) => s.products);
  const packages = useStore((s) => s.packages);
  const requests = useStore((s) => s.requests);
  const txs = useStore((s) => s.txs);
  const stock = useStock();
  const lookup = useLookup();
  const [tab, setTab] = useState<"stock" | "packages" | "movements">("stock");
  const [editing, setEditing] = useState<Draft | null>(null);
  const [pkgEditing, setPkgEditing] = useState<BreakfastPackage | null>(null);
  const [adjusting, setAdjusting] = useState<Product | null>(null);

  const demand = useMemo(() => Object.fromEntries(upcomingShortages(requests, packages, stock).map((d) => [d.productId, d])), [requests, packages, stock]);
  const expiring = expiringSoon(products.filter((p) => p.active && (stock[p.id] ?? 0) > 0));

  return (
    <>
      <PageHeader
        title="Products & stock"
        description="Catalogue, breakfast packages and live stock from every inventory movement."
        actions={
          <>
            <ExportButton filename="inventory.csv" rows={() => products.map((p) => ({ product: p.name, category: p.category, unit: p.unit, unit_cost: p.unitCost, in_stock: stock[p.id] ?? 0, needed_for_open_requests: demand[p.id]?.need ?? 0, expiry: p.expiry ?? "" }))} />
            <Button size="sm" onClick={() => setEditing(blank())}><Plus /> Add product</Button>
          </>
        }
      />

      {expiring.length > 0 && (
        <p className="mb-4 flex gap-2 rounded-2xl bg-amber-50 p-4 text-sm text-amber-800 ring-1 ring-amber-200">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          Expiring within 7 days: {expiring.map((p) => `${p.name} (${fmtDate(p.expiry)})`).join(", ")}
        </p>
      )}

      <Segmented className="mb-4" value={tab} onChange={setTab} options={[{ value: "stock", label: "Catalogue & stock" }, { value: "packages", label: "Breakfast packages", count: packages.length }, { value: "movements", label: "Stock movements" }]} />

      {tab === "stock" && (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((p) => {
            const have = stock[p.id] ?? 0;
            const need = demand[p.id]?.need ?? 0;
            const short = need > have;
            return (
              <li key={p.id} className={cn("overflow-hidden rounded-2xl bg-white ring-1 ring-line", !p.active && "opacity-60")}>
                <div className="relative h-32 bg-teal-50">
                  {p.image ? <Image src={p.image} alt="" fill sizes="(min-width: 1280px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" /> : <div className="grid h-full place-items-center text-teal-300"><Apple className="size-10" /></div>}
                  <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-teal-900 backdrop-blur">{p.category}</span>
                  {!p.active && <span className="absolute right-3 top-3 rounded-full bg-slate-800 px-2.5 py-1 text-xs font-semibold text-white">Inactive</span>}
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-teal-950">{p.name}</p>
                      <p className="text-xs text-ink-soft">{inr(p.unitCost)}/{p.unit} · {lookup.supplier(p.supplierId)?.name ?? "No supplier"}</p>
                    </div>
                    <p className={cn("text-right text-2xl font-extrabold tabular-nums", short ? "text-orange-700" : "text-teal-950")}>{have}</p>
                  </div>
                  <div className="mt-3 grid gap-1.5">
                    <div className="flex justify-between text-xs text-ink-soft"><span>Needed for open requests</span><span className="font-semibold">{need}</span></div>
                    <Progress value={have} max={Math.max(need, 1)} tone={short ? "warn" : "teal"} />
                    {short && <p className="text-xs font-semibold text-orange-700">Short by {need - have} {p.unit}</p>}
                  </div>
                  <p className="mt-3 text-xs text-ink-soft">Allergens: {p.allergens || "Not set"} · {p.storage || "Not set"}</p>
                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <Button size="sm" variant="secondary" onClick={() => setEditing(p)}><Pencil /> Edit</Button>
                    <Button size="sm" variant="secondary" onClick={() => setAdjusting(p)}><Scale /> Adjust</Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {tab === "packages" && (
        <div className="grid gap-3 md:grid-cols-2">
          {packages.map((pkg) => (
            <div key={pkg.id} className="rounded-2xl bg-white p-5 ring-1 ring-line">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-lg font-bold text-teal-950">{pkg.name}</p>
                  <p className="text-sm text-ink-soft">{pkg.region} · {pkg.active ? "Active" : "Inactive"}</p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => setPkgEditing(pkg)}><Pencil /> Edit</Button>
              </div>
              <ul className="mt-4 divide-y divide-line rounded-xl ring-1 ring-line">
                {pkg.items.map((i) => (
                  <li key={i.productId} className="flex justify-between px-3 py-2.5 text-sm">
                    <span>{lookup.product(i.productId)?.name}</span>
                    <span className="font-semibold">× {i.qty}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-ink-soft">Cost per package: <strong className="text-teal-950">{inr(pkg.items.reduce((s, i) => s + (lookup.product(i.productId)?.unitCost ?? 0) * i.qty, 0))}</strong> (before donations)</p>
            </div>
          ))}
          <button onClick={() => setPkgEditing({ id: `pkg-${Date.now().toString(36)}`, name: "", region: "", items: [], active: true })} className="grid min-h-48 cursor-pointer place-items-center rounded-2xl border-2 border-dashed border-teal-200 text-teal-700 hover:bg-white">
            <span className="grid justify-items-center gap-2 font-semibold"><PackagePlus className="size-7" /> New regional package</span>
          </button>
        </div>
      )}

      {tab === "movements" && (
        txs.length === 0 ? <EmptyState title="No stock movements yet" /> : (
          <div className="overflow-hidden rounded-2xl bg-white ring-1 ring-line">
            <ul className="divide-y divide-line">
              {[...txs].reverse().slice(0, 60).map((t) => (
                <li key={t.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                  <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold capitalize", t.qty > 0 ? "bg-green-50 text-green-800" : t.type === "wastage" ? "bg-orange-50 text-orange-800" : "bg-slate-100 text-slate-700")}>{t.type}</span>
                  <span className="min-w-0 flex-1 truncate">{lookup.product(t.productId)?.name} <span className="text-ink-soft">· {t.ref}</span></span>
                  <span className={cn("font-bold tabular-nums", t.qty > 0 ? "text-green-700" : "text-teal-950")}>{t.qty > 0 ? "+" : ""}{t.qty}</span>
                  <span className="hidden w-32 text-right text-xs text-ink-soft sm:block">{fmtDateTime(t.at)}</span>
                </li>
              ))}
            </ul>
          </div>
        )
      )}

      <ProductForm key={editing?.id ?? (editing ? "new" : "none")} initial={editing} onClose={() => setEditing(null)} />
      <PackageEditor key={pkgEditing?.id ?? "none"} pkg={pkgEditing} onClose={() => setPkgEditing(null)} />
      <AdjustModal key={adjusting?.id ?? "none"} product={adjusting} onClose={() => setAdjusting(null)} />
    </>
  );
}

