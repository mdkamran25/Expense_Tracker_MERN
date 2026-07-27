import { motion } from "framer-motion";
import type { CategoryTotal } from "../../types";
import { CATEGORY_COLORS } from "../../lib/chartColors";
import { formatCurrency } from "../../lib/format";
import { EmptyState } from "../ui/EmptyState";
import { PieChart as PieChartIcon } from "lucide-react";

export function CategoryProgressList({ data }: { data: CategoryTotal[] }) {
  const filtered = data.filter((d) => d.total > 0);
  const total = filtered.reduce((sum, d) => sum + d.total, 0);

  if (!filtered.length) {
    return (
      <EmptyState
        icon={PieChartIcon}
        title="No expenses this month"
        description="Add an expense to see the category breakdown."
      />
    );
  }

  return (
    <ul className="flex flex-col gap-4">
      {[...filtered]
        .sort((a, b) => b.total - a.total)
        .slice(0, 5)
        .map((entry, index) => {
          const pct = total > 0 ? (entry.total / total) * 100 : 0;
          const color = CATEGORY_COLORS[entry.category];
          return (
            <li key={entry.category}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="font-medium text-neutral-700 dark:text-neutral-200">{entry.category}</span>
                <span className="font-semibold text-neutral-900 dark:text-neutral-50">
                  {formatCurrency(entry.total)}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.6, delay: index * 0.05, ease: "easeOut" }}
                />
              </div>
            </li>
          );
        })}
    </ul>
  );
}
