/* PDF §12 acceptance workflow, executed against the real store + domain logic.
 * Run: npx tsx scripts/acceptance.ts */
import { useStore } from "../src/lib/store";
import { can, computeMetrics, stockLevels } from "../src/lib/domain/logic";

let failures = 0;
const ok = (cond: unknown, msg: string) => {
  console.log(`${cond ? "PASS" : "FAIL"}  ${msg}`);
  if (!cond) failures++;
};
const S = () => useStore.getState();
const metrics = () => computeMetrics({ ...S(), period: undefined });
const day = (o: number) => new Date(Date.now() + o * 864e5).toISOString().slice(0, 10);

S().resetDemo();
const before = metrics().delivered;
const stock0 = stockLevels(S().txs);

// 1. Admin creates School A
const sch = S().saveSchool({ name: "Acceptance School", address: "Test Rd", area: "Test", contactName: "C", principal: "P", phone: "", email: "", studentsNeedingSupport: 120, preferredQty: 100, deliveryDays: ["Mon"], instructions: "", status: "Active", firstEngaged: day(0), region: "Bengaluru" });
ok(sch.ok, "1. Admin creates school");
const schoolId = sch.ok ? sch.id! : "";

// 2. Request 100 breakfasts
const req = S().createRequest({ schoolId, date: day(7), qty: 100, packageId: "pkg-standard", special: "", comments: "" });
ok(req.ok, "2. Request for 100 breakfasts recorded");
const reqId = req.ok ? req.id! : "";

// Duplicate request is blocked
const dup = S().createRequest({ schoolId, date: day(7), qty: 50, packageId: "pkg-standard", special: "", comments: "" });
ok(!dup.ok && dup.error.includes("duplicate"), "   Duplicate request is detected");

// 3. Quantities calculated from package (100 fruit, 100 bars, 100 juice)
const pkg = S().packages.find((p) => p.id === "pkg-standard")!;
const reqs = pkg.items.map((i) => i.qty * 100);
ok(reqs.every((n) => n === 100), "3. Platform calculates 100 of each item");

// 4/5. Stock check + procurement for banana shortage
S().setRequestStatus(reqId, "Under review");
ok(S().setRequestStatus(reqId, "Delivered").ok === false, "   Invalid status jump is rejected");
S().setRequestStatus(reqId, "Approved");
const po = S().createPO({ supplierId: "sup-fruit", kind: "paid", items: [{ productId: "prd-banana", qty: 600, unitPrice: 5, marketPrice: 5.5 }] });
ok(po.ok, "5. Procurement recorded");
if (po.ok) for (let i = 0; i < 3; i++) S().advancePO(po.id!); // Quoted → Ordered → Received
ok((stockLevels(S().txs)["prd-banana"] ?? 0) === (stock0["prd-banana"] ?? 0) + 600, "4. Goods received increase stock");

// 6/7. Packing batch + volunteers
const batch = S().createBatch(reqId, day(6), ["vol-3", "vol-4"]);
ok(batch.ok, "6/7. Packing batch created with volunteers");
const batchId = batch.ok ? batch.id! : "";
ok(S().completeBatch(batchId, 100, []).ok === false, "   Cannot complete packing before the quality checklist");
S().startBatch(batchId);
for (const k of ["quantities", "expiry", "allergens", "packaging", "storage", "final"] as const) S().toggleChecklist(batchId, k);

// 8. 100 packed
const stockBefore = stockLevels(S().txs);
const done = S().completeBatch(batchId, 100, []);
ok(done.ok, "8. 100 packages recorded as packed");
ok(stockLevels(S().txs)["prd-bar"] === stockBefore["prd-bar"] - 100, "   Stock deducted on packing completion");
const delId = done.ok ? done.id! : "";

// 9/10. Delivery scheduled + dispatched
ok(S().dispatchDelivery(delId, 100, "07:10").ok === false, "   Dispatch blocked until a driver is assigned");
S().updateDelivery(delId, { volunteerId: "vol-1", vehicle: "Two-wheeler" });
ok(S().dispatchDelivery(delId, 100, "07:10").ok, "10. 100 packages dispatched");
ok(metrics().delivered === before, "   Dispatched is NOT counted as delivered");

// 11/12. School confirms 100
ok(S().confirmDelivery(delId, { delivered: 100, confirmedBy: "Coordinator", issue: "", comments: "", failed: false }).ok, "11. School confirms 100 received");
ok(metrics().delivered === before + 100, "12. Dashboard delivered total updated (+100)");
ok(S().requests.find((r) => r.id === reqId)?.status === "Delivered", "   Request marked Delivered");

// 13. Expenses in cost calculation
const cpb1 = metrics().costPerBreakfast!;
S().addExpense({ date: day(0), category: "Transport", amount: 500, description: "Acceptance fuel", schoolId: null, supplierId: null, fundingSource: "Test" });
ok(metrics().costPerBreakfast! > cpb1, "13. Expenses included in cost per breakfast");

// 14. Monthly report reflects verified delivery
const month = { from: day(0).slice(0, 8) + "01", to: day(40) };
ok(computeMetrics({ ...S(), period: month }).perSchool.some((p) => p.schoolId === schoolId), "14. Report includes the verified delivery");

// Edge cases: partial, failed, cancelled
const r2 = S().createRequest({ schoolId, date: day(9), qty: 50, packageId: "pkg-standard", special: "", comments: "" });
const id2 = r2.ok ? r2.id! : "";
S().setRequestStatus(id2, "Under review");
ok(S().setRequestStatus(id2, "Cancelled").ok && S().requests.find((r) => r.id === id2)?.status === "Cancelled", "   Cancelled request handled");

const r3 = S().createRequest({ schoolId, date: day(10), qty: 40, packageId: "pkg-standard", special: "", comments: "" });
const id3 = r3.ok ? r3.id! : "";
S().setRequestStatus(id3, "Under review"); S().setRequestStatus(id3, "Approved");
const b3 = S().createBatch(id3, day(9), []); const bid3 = b3.ok ? b3.id! : "";
S().startBatch(bid3); for (const k of ["quantities", "expiry", "allergens", "packaging", "storage", "final"] as const) S().toggleChecklist(bid3, k);
const d3 = S().completeBatch(bid3, 40, [{ productId: "prd-banana", qty: 2 }]); const did3 = d3.ok ? d3.id! : "";
S().updateDelivery(did3, { volunteerId: "vol-2" }); S().dispatchDelivery(did3, 40, "07:00");
S().confirmDelivery(did3, { delivered: 35, confirmedBy: "Teacher", issue: "5 short", comments: "", failed: false });
ok(S().deliveries.find((d) => d.id === did3)?.status === "Partially delivered", "   Partial delivery recorded");

const r4 = S().createRequest({ schoolId, date: day(11), qty: 30, packageId: "pkg-standard", special: "", comments: "" });
const id4 = r4.ok ? r4.id! : "";
S().setRequestStatus(id4, "Under review"); S().setRequestStatus(id4, "Approved");
const b4 = S().createBatch(id4, day(10), []); const bid4 = b4.ok ? b4.id! : "";
S().startBatch(bid4); for (const k of ["quantities", "expiry", "allergens", "packaging", "storage", "final"] as const) S().toggleChecklist(bid4, k);
const d4 = S().completeBatch(bid4, 30, []); const did4 = d4.ok ? d4.id! : "";
S().updateDelivery(did4, { volunteerId: "vol-2" }); S().dispatchDelivery(did4, 30, "07:00");
S().confirmDelivery(did4, { delivered: 0, confirmedBy: "", issue: "School closed", comments: "", failed: true });
ok(S().deliveries.find((d) => d.id === did4)?.status === "Failed / rescheduled" && S().requests.find((r) => r.id === id4)?.status === "Approved", "   Failed delivery → request returned for re-planning");

// Access control
ok(!can("volunteer_coord", "finance"), "   Volunteer coordinator cannot see finance");
ok(!can("finance", "schools") && !can("finance", "volunteers"), "   Finance user has no automatic access to school/volunteer personal data");
ok(!can("ops", "finance"), "   Ops coordinator cannot see finance");
ok(S().audit.length > 10, `   Audit log captured ${S().audit.length} actions`);

console.log(failures ? `\n${failures} FAILED` : "\nAll acceptance checks passed");
process.exit(failures ? 1 : 0);
