import {
  Apple,
  BarChart3,
  Building2,
  ClipboardList,
  Inbox,
  LayoutDashboard,
  Package,
  Settings,
  Truck,
  Users,
  Wallet,
  Warehouse,
} from "lucide-react";
import type { Module } from "@/lib/domain/logic";

export const platformNav: { href: string; label: string; icon: React.ElementType; module: Module; group: "Operations" | "Resources" | "Insights" }[] = [
  { href: "/platform", label: "Dashboard", icon: LayoutDashboard, module: "dashboard", group: "Operations" },
  { href: "/platform/requests", label: "Requests", icon: ClipboardList, module: "requests", group: "Operations" },
  { href: "/platform/packing", label: "Packing", icon: Package, module: "packing", group: "Operations" },
  { href: "/platform/deliveries", label: "Deliveries", icon: Truck, module: "deliveries", group: "Operations" },
  { href: "/platform/schools", label: "Schools", icon: Building2, module: "schools", group: "Resources" },
  { href: "/platform/products", label: "Products & stock", icon: Apple, module: "products", group: "Resources" },
  { href: "/platform/suppliers", label: "Suppliers", icon: Warehouse, module: "suppliers", group: "Resources" },
  { href: "/platform/volunteers", label: "Volunteers", icon: Users, module: "volunteers", group: "Resources" },
  { href: "/platform/finance", label: "Finance", icon: Wallet, module: "finance", group: "Insights" },
  { href: "/platform/reports", label: "Impact reports", icon: BarChart3, module: "reports", group: "Insights" },
  { href: "/platform/enquiries", label: "Enquiries", icon: Inbox, module: "enquiries", group: "Insights" },
  { href: "/platform/settings", label: "Settings & audit", icon: Settings, module: "settings", group: "Insights" },
];
