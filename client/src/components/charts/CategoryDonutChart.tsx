import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import type { CategoryTotal } from "../../types";
import { CATEGORY_COLORS } from "../../lib/chartColors";
import { formatCurrency } from "../../lib/format";
import { EmptyState } from "../ui/EmptyState";
import { PieChart as PieChartIcon } from "lucide-react";

function ChartTooltip({ active, payload }: { active?: boolean; payload?: { name: string; value: number }[] }) {
  if (!active || !payload?.length) return null;
  const entry = payload[0];
  return (
    <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm shadow-lg dark:border-neutral-700 dark:bg-neutral-900">
      <p className="font-medium text-neutral-800 dark:text-neutral-100">{entry.name}</p>
      <p className="text-neutral-500 dark:text-neutral-400">{formatCurrency(entry.value)}</p>
    </div>
  );
}

export function CategoryDonutChart({ data }: { data: CategoryTotal[] }) {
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
    <div className="flex flex-col gap-4 @xl:flex-row @xl:items-center">
      <div className="relative mx-auto h-48 w-48 shrink-0 @xl:mx-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={filtered}
              dataKey="total"
              nameKey="category"
              innerRadius="62%"
              outerRadius="100%"
              paddingAngle={2}
              stroke="none"
              isAnimationActive
              animationDuration={600}
            >
              {filtered.map((entry) => (
                <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category]} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xs text-neutral-400">Total</span>
          <span className="text-xl font-semibold text-neutral-900 dark:text-neutral-50">
            {formatCurrency(total)}
          </span>
        </div>
      </div>

      <ul className="min-w-0 flex-1 space-y-2">
        {[...filtered]
          .sort((a, b) => b.total - a.total)
          .map((entry) => (
            <li key={entry.category} className="flex items-center gap-2 text-sm">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: CATEGORY_COLORS[entry.category] }}
              />
              <span className="min-w-0 flex-1 truncate text-neutral-600 dark:text-neutral-300">
                {entry.category}
              </span>
              <span className="shrink-0 whitespace-nowrap font-medium text-neutral-800 dark:text-neutral-100">
                {formatCurrency(entry.total)}{" "}
                <span className="text-xs font-normal text-neutral-400">
                  ({((entry.total / total) * 100).toFixed(0)}%)
                </span>
              </span>
            </li>
          ))}
      </ul>
    </div>
  );
}
