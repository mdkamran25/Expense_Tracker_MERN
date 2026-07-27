import { LayoutDashboard, Receipt, Wallet, PieChart, Repeat, BarChart3 } from "lucide-react";

export const NAV_ITEMS = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/expenses", label: "Expenses", icon: Receipt, end: false },
  { to: "/income", label: "Income", icon: Wallet, end: false },
  { to: "/budgets", label: "Budgets", icon: PieChart, end: false },
  { to: "/analytics", label: "Analytics", icon: BarChart3, end: false },
  { to: "/recurring", label: "Recurring", icon: Repeat, end: false },
] as const;
