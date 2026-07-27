import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Wallet, TrendingUp, TrendingDown, PiggyBank, AlertTriangle, Crown, Heart, Receipt } from "lucide-react";
import { StatCard } from "../components/ui/StatCard";
import { Card } from "../components/ui/Card";
import { Spinner } from "../components/ui/Spinner";
import { TrendLineChart } from "../components/charts/TrendLineChart";
import { CategoryProgressList } from "../components/dashboard/CategoryProgressList";
import { InsightTile } from "../components/dashboard/InsightTile";
import { CategoryIconAvatar } from "../components/ui/CategoryIconAvatar";
import { EmptyState } from "../components/ui/EmptyState";
import * as summaryApi from "../api/summary";
import * as expensesApi from "../api/expenses";
import type { BudgetAlert, CategoryTotal, Expense, MonthlySummary } from "../types";
import * as budgetsApi from "../api/budgets";
import { formatCurrency, formatDate } from "../lib/format";
import { buildInsightTiles } from "../lib/insights";

export function DashboardPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [summary, setSummary] = useState<MonthlySummary | null>(null);
  const [categories, setCategories] = useState<CategoryTotal[]>([]);
  const [trend, setTrend] = useState<MonthlySummary[]>([]);
  const [alerts, setAlerts] = useState<BudgetAlert[]>([]);
  const [highest, setHighest] = useState<CategoryTotal | null>(null);
  const [recent, setRecent] = useState<Expense[]>([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      const [summaryRes, categoriesRes, trendRes, alertsRes, highestRes, recentRes] = await Promise.all([
        summaryApi.getMonthlySummary(),
        summaryApi.getCategorySummary(),
        summaryApi.getMonthlyTrend(6),
        budgetsApi.getBudgetAlerts(),
        summaryApi.getHighestSpendingCategory(),
        expensesApi.searchExpenses({ page: 1, limit: 5 }),
      ]);
      if (cancelled) return;
      setSummary(summaryRes);
      setCategories(categoriesRes);
      setTrend(trendRes);
      setAlerts(alertsRes);
      setHighest(highestRes);
      setRecent(recentRes.expenses);
      setIsLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (isLoading || !summary) return <Spinner label="Loading your dashboard…" />;

  const previous = trend.length >= 2 ? trend[trend.length - 2] : null;
  const incomeDelta = previous && previous.income > 0 ? ((summary.income - previous.income) / previous.income) * 100 : undefined;
  const expenseDelta = previous && previous.expense > 0 ? ((summary.expense - previous.expense) / previous.expense) * 100 : undefined;
  const tiles = buildInsightTiles(summary, alerts, highest, { alert: AlertTriangle, highest: Crown, savings: Heart });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">Dashboard</h1>
        <p className="text-sm text-neutral-400">Welcome back! Here's your financial overview.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Remaining Balance" value={summary.remainingBalance} icon={Wallet} tone="brand" index={0} />
        <StatCard
          label="Income this month"
          value={summary.income}
          icon={TrendingUp}
          tone="good"
          delta={incomeDelta !== undefined ? { value: incomeDelta, positiveIsGood: true } : undefined}
          index={1}
        />
        <StatCard
          label="Expense this month"
          value={summary.expense}
          icon={TrendingDown}
          tone="critical"
          delta={expenseDelta !== undefined ? { value: expenseDelta, positiveIsGood: false } : undefined}
          index={2}
        />
        <StatCard label="Savings this month" value={summary.savings} icon={PiggyBank} tone="neutral" index={3} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.35 }}
          className="lg:col-span-3"
        >
          <Card className="p-5">
            <h2 className="mb-1 text-base font-semibold text-neutral-800 dark:text-neutral-100">Expenses Over Time</h2>
            <p className="mb-4 text-sm text-neutral-400">Your spending trend for the last {trend.length} months</p>
            <TrendLineChart data={trend} />
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.35 }}
          className="lg:col-span-2"
        >
          <Card className="p-5">
            <h2 className="mb-1 text-base font-semibold text-neutral-800 dark:text-neutral-100">Spending by Category</h2>
            <p className="mb-4 text-sm text-neutral-400">Top 5 categories this month</p>
            <CategoryProgressList data={categories} />
          </Card>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.35 }}>
        <Card className="p-5">
          <h2 className="mb-1 text-base font-semibold text-neutral-800 dark:text-neutral-100">Recent Transactions</h2>
          <p className="mb-4 text-sm text-neutral-400">Your latest expenses</p>
          {recent.length === 0 ? (
            <EmptyState icon={Receipt} title="No transactions yet" description="Add your first expense to see it here." />
          ) : (
            <ul className="flex flex-col gap-3">
              {recent.map((expense) => (
                <li key={expense._id} className="flex items-center gap-3">
                  <CategoryIconAvatar category={expense.category} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-neutral-800 dark:text-neutral-100">
                      {expense.description || expense.category}
                    </p>
                    <p className="text-xs text-neutral-400">{expense.category}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-red-500">-{formatCurrency(expense.amount)}</p>
                    <p className="text-xs text-neutral-400">{formatDate(expense.date)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </motion.div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {tiles.map((tile, index) => (
          <InsightTile key={tile.title} {...tile} index={index} />
        ))}
      </div>
    </div>
  );
}
