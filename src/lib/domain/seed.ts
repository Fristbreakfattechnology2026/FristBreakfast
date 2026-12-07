/* Demo seed — SAMPLE DATA for development, not actual First Breakfast impact. Dates are relative to "today". */
import type {
  Activity,
  BreakfastPackage,
  BreakfastRequest,
  Contribution,
  Delivery,
  Enquiry,
  Expense,
  Feedback,
  InventoryTx,
  PackingBatch,
  Product,
  PurchaseOrder,
  School,
  Settings,
  Supplier,
  Volunteer,
} from "./types";

export function day(offset: number, base = new Date()) {
  const d = new Date(base);
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
}
const at = (offset: number, time = "08:00") => `${day(offset)}T${time}:00`;

export function buildSeed() {
  const products: Product[] = [
    { id: "prd-banana", name: "Banana (seasonal fruit)", category: "Fruits", supplierId: "sup-fruit", unit: "pc", unitCost: 5, expiry: day(4), storage: "Cool, dry, ventilated", allergens: "None known", specs: "Medium, yellow-green, firm", active: true, image: "/images/fruit-cut.webp" },
    { id: "prd-bar", name: "Nutty bar 30 g", category: "Nutrition bars", supplierId: "sup-bar", unit: "pc", unitCost: 12, expiry: day(90), storage: "Below 25°C", allergens: "Peanuts, tree nuts", specs: "30 g, individually wrapped", active: true, image: "/images/granola-bar.webp" },
    { id: "prd-juice", name: "Fruit juice 200 ml", category: "Juices", supplierId: "sup-juice", unit: "pack", unitCost: 10, expiry: day(60), storage: "Below 30°C, away from sun", allergens: "None known", specs: "Tetra pack with straw, no added sugar", active: true, image: "/images/juice-bottle.webp" },
    { id: "prd-bag", name: "Paper breakfast bag", category: "Packaging", supplierId: "sup-pack", unit: "pc", unitCost: 1.5, expiry: null, storage: "Dry", allergens: "—", specs: "Kraft paper, food grade", active: true, image: "/images/volunteers-bags.webp" },
    { id: "prd-napkin", name: "Paper napkin", category: "Other supplies", supplierId: "sup-pack", unit: "pc", unitCost: 0.5, expiry: null, storage: "Dry", allergens: "—", specs: "Single ply", active: false },
  ];

  const packages: BreakfastPackage[] = [
    {
      id: "pkg-standard",
      name: "Standard breakfast",
      region: "Bengaluru",
      active: true,
      items: [
        { productId: "prd-banana", qty: 1 },
        { productId: "prd-bar", qty: 1 },
        { productId: "prd-juice", qty: 1 },
        { productId: "prd-bag", qty: 1 },
      ],
    },
  ];

  const suppliers: Supplier[] = [
    { id: "sup-fruit", name: "Fresh Fruit Supplier", contact: "Supplier contact A", phone: "+91 90000 00001", email: "fruit@example.com", location: "KR Market, Bengaluru", supplyType: "paid", deliveryTerms: "Next-day delivery, before 7 pm", paymentStatus: "Up to date", products: [{ productId: "prd-banana", quotedPrice: 5.5, agreedPrice: 5 }] },
    { id: "sup-bar", name: "Nutrition Bar Brand", contact: "Supplier contact B", phone: "+91 90000 00002", email: "bars@example.com", location: "Peenya, Bengaluru", supplyType: "discounted", deliveryTerms: "Weekly, min 200 units", paymentStatus: "Pending", products: [{ productId: "prd-bar", quotedPrice: 20, agreedPrice: 12 }] },
    { id: "sup-juice", name: "Juice Manufacturer", contact: "Supplier contact C", phone: "+91 90000 00003", email: "juice@example.com", location: "Hosur Road", supplyType: "donation", deliveryTerms: "Monthly donation batch", paymentStatus: "Up to date", products: [{ productId: "prd-juice", quotedPrice: 15, agreedPrice: 10 }] },
    { id: "sup-pack", name: "Packaging Supplier", contact: "Supplier contact D", phone: "+91 90000 00004", email: "pack@example.com", location: "Chickpet", supplyType: "paid", deliveryTerms: "On order, 2 days", paymentStatus: "Up to date", products: [{ productId: "prd-bag", quotedPrice: 2, agreedPrice: 1.5 }, { productId: "prd-napkin", quotedPrice: 0.6, agreedPrice: 0.5 }] },
  ];

  const purchaseOrders: PurchaseOrder[] = [
    { id: "PO-1001", supplierId: "sup-fruit", kind: "paid", items: [{ productId: "prd-banana", qty: 400, unitPrice: 5, marketPrice: 5.5 }], status: "Paid", invoiceNo: "INV-F-221", createdAt: day(-12), receivedAt: day(-10), paidAt: day(-9) },
    { id: "PO-1002", supplierId: "sup-bar", kind: "discounted", items: [{ productId: "prd-bar", qty: 1100, unitPrice: 12, marketPrice: 20 }], status: "Received", invoiceNo: "INV-B-090", createdAt: day(-12), receivedAt: day(-10), paidAt: null },
    { id: "PO-1003", supplierId: "sup-juice", kind: "donation", items: [{ productId: "prd-juice", qty: 400, unitPrice: 0, marketPrice: 10 }], status: "Received", invoiceNo: "DON-J-01", createdAt: day(-11), receivedAt: day(-10), paidAt: null },
    { id: "PO-1004", supplierId: "sup-pack", kind: "paid", items: [{ productId: "prd-bag", qty: 1100, unitPrice: 1.5, marketPrice: 2 }], status: "Paid", invoiceNo: "INV-P-310", createdAt: day(-12), receivedAt: day(-11), paidAt: day(-11) },
    { id: "PO-1005", supplierId: "sup-fruit", kind: "paid", items: [{ productId: "prd-banana", qty: 200, unitPrice: 5, marketPrice: 5.5 }], status: "Requested", invoiceNo: "", createdAt: day(-1), receivedAt: null, paidAt: null },
  ];

  const schools: School[] = [
    { id: "sch-a", name: "School A", address: "4th Block, Jayanagar", area: "Jayanagar", contactName: "Coordinator A", principal: "Principal A", phone: "+91 80000 00001", email: "schoola@example.org", studentsNeedingSupport: 120, preferredQty: 100, deliveryDays: ["Mon", "Wed", "Fri"], instructions: "Gate 2, hand over to the staff room by 7:45 am", status: "Active", firstEngaged: day(-60), region: "Bengaluru", notes: [{ id: "n1", at: at(-55, "11:00"), author: "Demo Admin", text: "First meeting with principal — keen to start with Class 4–7." }] },
    { id: "sch-b", name: "School B", address: "Main Road, Shivajinagar", area: "Shivajinagar", contactName: "Coordinator B", principal: "Principal B", phone: "+91 80000 00002", email: "schoolb@example.org", studentsNeedingSupport: 90, preferredQty: 100, deliveryDays: ["Tue", "Thu"], instructions: "Call coordinator on arrival", status: "Active", firstEngaged: day(-50), region: "Bengaluru", notes: [] },
    { id: "sch-c", name: "School C", address: "Near railway station, Yeshwanthpur", area: "Yeshwanthpur", contactName: "Coordinator C", principal: "Principal C", phone: "+91 80000 00003", email: "schoolc@example.org", studentsNeedingSupport: 110, preferredQty: 100, deliveryDays: ["Mon", "Thu"], instructions: "Deliver to the kitchen entrance", status: "Active", firstEngaged: day(-45), region: "Bengaluru", notes: [] },
    { id: "sch-d", name: "School D", address: "Hebbal", area: "Hebbal", contactName: "Principal D", principal: "Principal D", phone: "+91 80000 00004", email: "schoold@example.org", studentsNeedingSupport: 150, preferredQty: 0, deliveryDays: [], instructions: "", status: "Assessment in progress", firstEngaged: day(-20), region: "Bengaluru", notes: [] },
    { id: "sch-e", name: "School E", address: "Banashankari 2nd Stage", area: "Banashankari", contactName: "Principal E", principal: "Principal E", phone: "+91 80000 00005", email: "schoole@example.org", studentsNeedingSupport: 80, preferredQty: 0, deliveryDays: [], instructions: "", status: "Meeting scheduled", firstEngaged: day(-8), region: "Bengaluru", notes: [] },
    { id: "sch-f", name: "School F", address: "KR Puram", area: "KR Puram", contactName: "", principal: "", phone: "", email: "", studentsNeedingSupport: 0, preferredQty: 0, deliveryDays: [], instructions: "", status: "Lead", firstEngaged: day(-2), region: "Bengaluru", notes: [] },
  ];

  const volunteers: Volunteer[] = [
    { id: "vol-1", name: "Volunteer Riya", email: "riya@example.com", phone: "+91 98000 00001", area: "Jayanagar", availability: ["Saturdays", "Weekday mornings"], preferred: ["Packing", "Delivery"], skills: "Two-wheeler, Kannada", registeredAt: day(-40), status: "Active", safeguardingApproved: true },
    { id: "vol-2", name: "Volunteer Sanjay", email: "sanjay@example.com", phone: "+91 98000 00002", area: "Malleshwaram", availability: ["Weekday mornings"], preferred: ["Delivery"], skills: "Car available", registeredAt: day(-38), status: "Active", safeguardingApproved: true },
    { id: "vol-3", name: "Volunteer Meera", email: "meera@example.com", phone: "+91 98000 00003", area: "Indiranagar", availability: ["Weekday evenings", "Sundays"], preferred: ["Packing", "Quality checks"], skills: "Food safety training", registeredAt: day(-35), status: "Active", safeguardingApproved: false },
    { id: "vol-4", name: "Volunteer Arjun", email: "arjun@example.com", phone: "+91 98000 00004", area: "Koramangala", availability: ["Saturdays"], preferred: ["Food collection", "Packing"], skills: "Logistics", registeredAt: day(-30), status: "Active", safeguardingApproved: false },
    { id: "vol-5", name: "Volunteer Kavya", email: "kavya@example.com", phone: "+91 98000 00005", area: "Basavanagudi", availability: ["Flexible"], preferred: ["Photography / communications"], skills: "Photography", registeredAt: day(-12), status: "Active", safeguardingApproved: true },
    { id: "vol-6", name: "Volunteer Imran", email: "imran@example.com", phone: "+91 98000 00006", area: "Shivajinagar", availability: ["Weekday mornings"], preferred: ["Delivery", "School coordination"], skills: "Urdu, Kannada", registeredAt: day(-3), status: "Pending", safeguardingApproved: false },
  ];

  const mkReq = (id: string, schoolId: string, offset: number, qty: number, status: BreakfastRequest["status"]): BreakfastRequest => ({
    id, schoolId, date: day(offset), qty, packageId: "pkg-standard", special: "", comments: "", status, createdAt: at(offset - 5, "10:00"),
    history: [{ status: "Submitted", at: at(offset - 5, "10:00"), by: "Ops Coordinator" }, ...(status !== "Submitted" ? [{ status, at: at(offset - 1, "18:00"), by: "Ops Coordinator" }] : [])],
  });

  const requests: BreakfastRequest[] = [
    mkReq("REQ-1031", "sch-a", -9, 100, "Delivered"),
    mkReq("REQ-1032", "sch-b", -8, 100, "Delivered"),
    mkReq("REQ-1033", "sch-c", -8, 100, "Delivered"),
    mkReq("REQ-1034", "sch-a", -6, 100, "Delivered"),
    mkReq("REQ-1035", "sch-b", -3, 100, "Delivered"),
    mkReq("REQ-1036", "sch-c", -3, 100, "Delivered"),
    mkReq("REQ-1037", "sch-a", -1, 100, "Dispatched"),
    mkReq("REQ-1038", "sch-c", 1, 100, "Scheduled"),
    mkReq("REQ-1039", "sch-a", 2, 100, "Approved"),
    mkReq("REQ-1040", "sch-b", 2, 100, "Under review"),
    mkReq("REQ-1041", "sch-d", 5, 60, "Submitted"),
  ];

  const done = [
    { req: "REQ-1031", school: "sch-a", off: -9, packed: 100, dispatched: 100, delivered: 100, vol: "vol-1" },
    { req: "REQ-1032", school: "sch-b", off: -8, packed: 100, dispatched: 100, delivered: 100, vol: "vol-2" },
    { req: "REQ-1033", school: "sch-c", off: -8, packed: 100, dispatched: 100, delivered: 100, vol: "vol-2" },
    { req: "REQ-1034", school: "sch-a", off: -6, packed: 100, dispatched: 100, delivered: 100, vol: "vol-1" },
    { req: "REQ-1035", school: "sch-b", off: -3, packed: 100, dispatched: 100, delivered: 100, vol: "vol-2" },
    { req: "REQ-1036", school: "sch-c", off: -3, packed: 98, dispatched: 98, delivered: 90, vol: "vol-1" },
    { req: "REQ-1037", school: "sch-a", off: -1, packed: 100, dispatched: 100, delivered: null, vol: "vol-1" },
  ];

  const fullChecklist = { quantities: true, expiry: true, allergens: true, packaging: true, storage: true, final: true };
  const batches: PackingBatch[] = done.map((d, i) => ({
    id: `PB-${201 + i}`,
    requestId: d.req,
    schoolId: d.school,
    packageId: "pkg-standard",
    qty: 100,
    date: day(d.off - 1),
    volunteerIds: ["vol-3", "vol-4"],
    status: "Completed",
    startedAt: at(d.off - 1, "17:00"),
    completedAt: at(d.off - 1, "18:30"),
    packed: d.packed,
    wastage: d.packed < 100 ? [{ productId: "prd-banana", qty: 100 - d.packed }] : [],
    checklist: fullChecklist,
  }));
  batches.push({ id: "PB-208", requestId: "REQ-1038", schoolId: "sch-c", packageId: "pkg-standard", qty: 100, date: day(0), volunteerIds: ["vol-3", "vol-4"], status: "Planned", startedAt: null, completedAt: null, packed: 0, wastage: [], checklist: {} });

  const deliveries: Delivery[] = done.map((d, i) => {
    const confirmed = d.delivered !== null;
    const status: Delivery["status"] = !confirmed ? "Dispatched" : d.delivered! < d.dispatched ? "Partially delivered" : "Delivered";
    return {
      id: `DEL-${301 + i}`,
      requestId: d.req,
      batchId: `PB-${201 + i}`,
      schoolId: d.school,
      date: day(d.off),
      planned: 100,
      dispatched: d.dispatched,
      delivered: d.delivered,
      volunteerId: d.vol,
      vehicle: d.vol === "vol-2" ? "Car" : "Two-wheeler + cargo box",
      dispatchTime: "07:10",
      status,
      confirmedBy: confirmed ? "School coordinator" : "",
      confirmedAt: confirmed ? at(d.off, "07:50") : null,
      issue: status === "Partially delivered" ? "8 packages short — damaged bananas removed at handover" : "",
      comments: "",
      history: [{ status: "Planned", at: at(d.off - 2), by: "Ops Coordinator" }, { status: "Dispatched", at: at(d.off, "07:10"), by: "Ops Coordinator" }, ...(confirmed ? [{ status, at: at(d.off, "07:50"), by: "Ops Coordinator" }] : [])],
    };
  });

  const txs: InventoryTx[] = [
    { id: "tx-1", productId: "prd-banana", qty: 400, type: "received", unitValue: 5, ref: "PO-1001", at: at(-10) },
    { id: "tx-2", productId: "prd-bar", qty: 1100, type: "received", unitValue: 12, ref: "PO-1002", at: at(-10) },
    { id: "tx-3", productId: "prd-juice", qty: 400, type: "donated", unitValue: 10, ref: "PO-1003", at: at(-10) },
    { id: "tx-4", productId: "prd-bag", qty: 1100, type: "received", unitValue: 1.5, ref: "PO-1004", at: at(-11) },
    { id: "tx-5", productId: "prd-banana", qty: 400, type: "received", unitValue: 5, ref: "Market purchase", at: at(-5) },
    { id: "tx-6", productId: "prd-juice", qty: 700, type: "donated", unitValue: 10, ref: "Juice donation #2", at: at(-5) },
  ];
  batches.filter((b) => b.status === "Completed").forEach((b, i) => {
    for (const pid of ["prd-banana", "prd-bar", "prd-juice", "prd-bag"]) {
      txs.push({ id: `tx-u${i}-${pid}`, productId: pid, qty: -b.packed, type: "used", unitValue: 0, ref: b.id, at: b.completedAt! });
    }
    for (const w of b.wastage) txs.push({ id: `tx-w${i}`, productId: w.productId, qty: -w.qty, type: "wastage", unitValue: 5, ref: b.id, at: b.completedAt! });
  });

  const activities: Activity[] = [
    ...batches.filter((b) => b.status === "Completed").slice(-4).map((b, i): Activity => ({
      id: `ACT-${401 + i}`,
      type: "Packing",
      title: `Packing — ${schools.find((s) => s.id === b.schoolId)!.name}`,
      date: b.date,
      start: "17:00",
      end: "18:30",
      location: "Community hall, Jayanagar",
      batchId: b.id,
      assignments: [{ volunteerId: "vol-3", attended: true, hours: 1.5 }, { volunteerId: "vol-4", attended: true, hours: 1.5 }],
      notified: true,
    })),
    { id: "ACT-409", type: "Packing", title: "Packing — School C", date: day(0), start: "17:00", end: "18:30", location: "Community hall, Jayanagar", batchId: "PB-208", assignments: [{ volunteerId: "vol-3", attended: null, hours: 0 }, { volunteerId: "vol-4", attended: null, hours: 0 }], notified: false },
    { id: "ACT-410", type: "Food collection", title: "Collect juice donation", date: day(3), start: "10:00", end: "11:30", location: "Hosur Road", batchId: null, assignments: [{ volunteerId: "vol-4", attended: null, hours: 0 }], notified: false },
  ];

  const expenses: Expense[] = [
    { id: "EXP-1", date: day(-9), category: "Product purchases", amount: 2000, description: "Bananas — PO-1001", schoolId: null, supplierId: "sup-fruit", fundingSource: "Founder contribution", poId: "PO-1001" },
    { id: "EXP-2", date: day(-11), category: "Packaging", amount: 1650, description: "Paper bags — PO-1004", schoolId: null, supplierId: "sup-pack", fundingSource: "Founder contribution", poId: "PO-1004" },
    { id: "EXP-3", date: day(-5), category: "Product purchases", amount: 2000, description: "Bananas — market purchase", schoolId: null, supplierId: "sup-fruit", fundingSource: "Community donations" },
    { id: "EXP-4", date: day(-8), category: "Transport", amount: 600, description: "Fuel for deliveries — week 1", schoolId: null, supplierId: null, fundingSource: "Founder contribution" },
    { id: "EXP-5", date: day(-3), category: "Transport", amount: 450, description: "Fuel for deliveries — week 2", schoolId: null, supplierId: null, fundingSource: "Community donations" },
    { id: "EXP-6", date: day(-7), category: "Storage", amount: 300, description: "Hall rental for packing", schoolId: null, supplierId: null, fundingSource: "Founder contribution" },
    { id: "EXP-7", date: day(-4), category: "Volunteer events", amount: 250, description: "Refreshments for packing volunteers", schoolId: null, supplierId: null, fundingSource: "Community donations" },
  ];

  const contributions: Contribution[] = [
    { id: "CON-1", date: day(-14), type: "Cash", source: "Founder", amount: 5000, description: "Pilot seed funding" },
    { id: "CON-2", date: day(-6), type: "Cash", source: "Community donations", amount: 3000, description: "Friends & family" },
  ];

  const feedback: Feedback[] = [
    { id: "FB-1", schoolId: "sch-a", date: day(-6), rating: 5, comment: "Students were very happy. Delivery on time." },
    { id: "FB-2", schoolId: "sch-b", date: day(-3), rating: 4, comment: "Good — could we get it 10 minutes earlier?" },
    { id: "FB-3", schoolId: "sch-c", date: day(-3), rating: 3, comment: "Some bananas were bruised." },
  ];

  const enquiries: Enquiry[] = [
    { id: "ENQ-1", type: "School", name: "Principal G", email: "schoolg@example.org", phone: "", org: "School G, Rajajinagar", message: "We'd like to discuss breakfast support for about 70 students.", details: { students: "70" }, createdAt: at(-1, "15:20"), status: "New" },
    { id: "ENQ-2", type: "Volunteer", name: "Volunteer applicant", email: "applicant@example.com", phone: "+91 98000 00099", org: "", message: "Free on Saturdays, happy to pack.", details: { availability: "Saturdays" }, createdAt: at(-2, "09:10"), status: "New" },
    { id: "ENQ-3", type: "Corporate / CSR", name: "CSR lead", email: "csr@example.com", phone: "", org: "A Bengaluru company", message: "Interested in employee volunteering.", details: {}, createdAt: at(-4, "12:00"), status: "Contacted" },
  ];

  const settings: Settings = {
    countingMethod:
      "Students reached = for each school, the highest school-confirmed number of breakfasts delivered on a single day, summed across schools. Repeat deliveries to the same school are not double-counted.",
    notifications: {
      request_submitted: true,
      request_confirmed: true,
      stock_low: true,
      packing_reminder: true,
      confirmation_missing: true,
      payment_outstanding: true,
      cost_spike: true,
      monthly_report: true,
    },
    costSpikeThreshold: 20,
    lowStockDays: 3,
  };

  return { products, packages, suppliers, purchaseOrders, schools, volunteers, requests, batches, deliveries, txs, activities, expenses, contributions, feedback, enquiries, settings };
}
