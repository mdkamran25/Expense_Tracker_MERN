import { Card } from "../ui/Card";
import { formatCurrency } from "../../lib/format";
import { CATEGORY_COLORS } from "../../lib/chartColors";
import type { Category } from "../../types";

interface CategoryBreakdownCardProps {
  category: Category;
  total: number;
  shareOfTotal: number;
  transactionCount: number;
  percentChange: number | null;
}

export function CategoryBreakdownCard({
  category,
  total,
  shareOfTotal,
  transactionCount,
  percentChange,
}: CategoryBreakdownCardProps) {
  const avgPerTransaction = transactionCount > 0 ? total / transactionCount : 0;
  const color = CATEGORY_COLORS[category];

  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <span className="font-medium text-neutral-800 dark:text-neutral-100">{category}</span>
        <span className="font-semibold" style={{ color }}>
          {formatCurrency(total)}
        </span>
      </div>
      <p className="mt-0.5 text-sm text-neutral-400">{shareOfTotal.toFixed(1)}% of total expenses</p>

      <div className="mt-4 flex flex-col gap-2 border-t border-neutral-100 pt-3 text-sm dark:border-neutral-800">
        <div className="flex items-center justify-between">
          <span className="text-neutral-400">Average per transaction</span>
          <span className="font-medium text-neutral-800 dark:text-neutral-100">{formatCurrency(avgPerTransaction)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-neutral-400">Number of transactions</span>
          <span className="font-medium text-neutral-800 dark:text-neutral-100">{transactionCount}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-neutral-400">Change from last month</span>
          <span className={`font-medium ${percentChange === null ? "text-neutral-400" : percentChange > 0 ? "text-red-500" : "text-emerald-600 dark:text-emerald-400"}`}>
            {percentChange === null ? "—" : `${percentChange > 0 ? "+" : ""}${percentChange.toFixed(1)}%`}
          </span>
        </div>
      </div>
    </Card>
  );
}
