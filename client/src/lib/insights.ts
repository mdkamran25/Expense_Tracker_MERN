import type { AlertTriangle, Crown, Heart } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { BudgetAlert, CategoryTotal, MonthlySummary } from "../types";
import { formatCurrency } from "./format";

export interface InsightTileData {
  icon: LucideIcon;
  title: string;
  description: string;
  tone: "info" | "critical" | "good" | "amber";
}

export function buildInsightTiles(
  summary: MonthlySummary,
  alerts: BudgetAlert[],
  highest: CategoryTotal | null,
  icons: { alert: typeof AlertTriangle; highest: typeof Crown; savings: typeof Heart }
): InsightTileData[] {
  const tiles: InsightTileData[] = [];
  const savingsRate = summary.income > 0 ? (summary.savings / summary.income) * 100 : 0;

  if (alerts.length > 0) {
    alerts.slice(0, 2).forEach((alert) => {
      tiles.push({
        icon: icons.alert,
        title: `${alert.category} budget warning`,
        description: `You've spent ${formatCurrency(alert.spent)} of your ${formatCurrency(alert.budget)} budget, over by ${formatCurrency(alert.overBy)}.`,
        tone: "critical",
      });
    });
  } else {
    tiles.push({
      icon: icons.alert,
      title: "All budgets on track",
      description: "You're within budget across every category this month.",
      tone: "good",
    });
  }

  if (highest) {
    tiles.push({
      icon: icons.highest,
      title: "Highest spending category",
      description: `${highest.category} accounts for ${formatCurrency(highest.total)} this month.`,
      tone: "info",
    });
  }

  tiles.push(
    summary.savings >= 0
      ? {
          icon: icons.savings,
          title: "Great job saving!",
          description: `You're saving ${savingsRate.toFixed(1)}% of your income this month. Keep up the good work!`,
          tone: "good",
        }
      : {
          icon: icons.alert,
          title: "Spending more than you earn",
          description: `Your expenses this month are ${formatCurrency(Math.abs(summary.savings))} over your income.`,
          tone: "amber",
        }
  );

  return tiles;
}
