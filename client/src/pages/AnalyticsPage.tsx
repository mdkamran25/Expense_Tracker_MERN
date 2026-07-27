import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, Crown, Heart } from "lucide-react";
import { StatCard } from "../components/ui/StatCard";
import { Card } from "../components/ui/Card";
import { Spinner } from "../components/ui/Spinner";
import { TrendLineChart } from "../components/charts/TrendLineChart";
import { CategoryDonutChart } from "../components/charts/CategoryDonutChart";
import { SimpleBarChart } from "../components/analytics/SimpleBarChart";
import { CategoryBreakdownCard } from "../components/analytics/CategoryBreakdownCard";
import { InsightTile } from "../components/dashboard/InsightTile";
import * as summaryApi from "../api/summary";
import * as budgetsApi from "../api/budgets";
import * as expensesApi from "../api/expenses";
import { CATEGORIES, type BudgetAlert, type Category, type CategoryTotal, type MonthlySummary, type SpendingTrendRow } from "../types";
import { formatCurrency, monthLabel } from "../lib/format";
import { buildInsightTiles } from "../lib/insights";
import { todayIso, firstDayOfMonthIso, currentWeekRange, WEEKDAY_LABELS, weekdayIndexMonFirst } from "../lib/dateRanges";

type Tab = "overview" | "trends" | "breakdown";
const TABS: { key: Tab; label: string }[] = [
  { key: "overview", label: "Overview" },
  { key: "trends", label: "Trends" },
  { key: "breakdown", label: "Breakdown" },
];

export function AnalyticsPage() {
  const [tab, setTab] = useState<Tab>("overview");
  const [isLoading, setIsLoading] = useState(true);
  const [summary, setSummary] = useState<MonthlySummary | null>(null);
  const [categories, setCategories] = useState<CategoryTotal[]>([]);
  const [trend, setTrend] = useState<MonthlySummary[]>([]);
  const [alerts, setAlerts] = useState<BudgetAlert[]>([]);
  const [highest, setHighest] = useState<CategoryTotal | null>(null);
  const [spendingTrend, setSpendingTrend] = useState<SpendingTrendRow[]>([]);
  const [monthCount, setMonthCount] = useState(0);
  const [weeklyData, setWeeklyData] = useState<{ label: string; value: number }[]>([]);
  const [categoryCounts, setCategoryCounts] = useState<Record<Category, number>>({} as Record<Category, number>);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setIsLoading(true);
      const weekRange = currentWeekRange();
      const [
        summaryRes,
        categoriesRes,
        trendRes,
        alertsRes,
        highestRes,
        spendingTrendRes,
        monthCountRes,
        weekExpensesRes,
        countsRes,
      ] = await Promise.all([
        summaryApi.getMonthlySummary(),
        summaryApi.getCategorySummary(),
        summaryApi.getMonthlyTrend(6),
        budgetsApi.getBudgetAlerts(),
        summaryApi.getHighestSpendingCategory(),
        summaryApi.getSpendingTrend(),
        expensesApi.searchExpenses({ dateFrom: firstDayOfMonthIso(), dateTo: todayIso(), limit: 1 }),
        expensesApi.searchExpenses({ dateFrom: weekRange.start, dateTo: weekRange.end, limit: 100 }),
        Promise.all(
          CATEGORIES.map((c) =>
            expensesApi
              .searchExpenses({ category: c, dateFrom: firstDayOfMonthIso(), dateTo: todayIso(), limit: 1 })
              .then((r) => [c, r.pagination.total] as const)
          )
        ),
      ]);
      if (cancelled) return;

      const weeklyTotals = Array(7).fill(0) as number[];
      weekExpensesRes.expenses.forEach((expense) => {
        weeklyTotals[weekdayIndexMonFirst(expense.date)] += expense.amount;
      });

      setSummary(summaryRes);
      setCategories(categoriesRes);
      setTrend(trendRes);
      setAlerts(alertsRes);
      setHighest(highestRes);
      setSpendingTrend(spendingTrendRes);
      setMonthCount(monthCountRes.pagination.total);
      setWeeklyData(WEEKDAY_LABELS.map((label, i) => ({ label, value: weeklyTotals[i] })));
      setCategoryCounts(Object.fromEntries(countsRes) as Record<Category, number>);
      setIsLoading(false);
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  if (isLoading || !summary) return <Spinner label="Loading analytics…" />;

  const elapsedDays = new Date().getDate();
  const avgDailySpend = summary.expense / elapsedDays;
  const previous = trend.length >= 2 ? trend[trend.length - 2] : null;
  let dailyDelta: number | undefined;
  if (previous) {
    const [year, monthNum] = previous.month.split("-").map(Number);
    const daysInPrevMonth = new Date(year, monthNum, 0).getDate();
    const previousAvgDaily = previous.expense / daysInPrevMonth;
    if (previousAvgDaily > 0) dailyDelta = ((avgDailySpend - previousAvgDaily) / previousAvgDaily) * 100;
  }
  const savingsRate = summary.income > 0 ? (summary.savings / summary.income) * 100 : 0;

  const totalExpense = categories.reduce((sum, c) => sum + c.total, 0);
  const breakdownRows = categories
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total)
    .map((c) => ({
      category: c.category,
      total: c.total,
      shareOfTotal: totalExpense > 0 ? (c.total / totalExpense) * 100 : 0,
      transactionCount: categoryCounts[c.category] ?? 0,
      percentChange: spendingTrend.find((s) => s.category === c.category)?.percentChange ?? null,
    }));

  const tiles = buildInsightTiles(summary, alerts, highest, { alert: AlertTriangle, highest: Crown, savings: Heart });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">Analytics & Insights</h1>
        <p className="text-sm text-neutral-400">Detailed analysis of your spending patterns and trends</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Avg. Daily Spend"
          value={avgDailySpend}
          delta={dailyDelta !== undefined ? { value: dailyDelta, positiveIsGood: false } : undefined}
          caption={dailyDelta === undefined ? "This month" : undefined}
        />
        <StatCard
          label="Top Category"
          value={highest?.category ?? "—"}
          caption={highest ? `${formatCurrency(highest.total)} this month` : "No expenses yet"}
        />
        <StatCard label="Transactions" value={monthCount} format="number" caption="This month" />
        <StatCard
          label="Savings Rate"
          value={`${savingsRate.toFixed(1)}%`}
          caption={savingsRate >= 20 ? "Above target" : "Below target"}
        />
      </div>

      <div className="inline-flex w-fit items-center gap-1 rounded-full bg-neutral-100 p-1 dark:bg-neutral-800">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
              tab === t.key ? "text-neutral-900 dark:text-neutral-50" : "text-neutral-500 dark:text-neutral-400"
            }`}
          >
            {tab === t.key && (
              <motion.div
                layoutId="analytics-tab-active"
                className="absolute inset-0 rounded-full bg-white shadow-sm dark:bg-neutral-700"
                transition={{ type: "spring", stiffness: 400, damping: 32 }}
              />
            )}
            <span className="relative z-10">{t.label}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
        >
          {tab === "overview" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <Card className="@container p-5">
                <h2 className="mb-1 text-base font-semibold text-neutral-800 dark:text-neutral-100">Spending by Category</h2>
                <p className="mb-4 text-sm text-neutral-400">Distribution of expenses this month</p>
                <CategoryDonutChart data={categories} />
              </Card>
              <Card className="p-5">
                <h2 className="mb-1 text-base font-semibold text-neutral-800 dark:text-neutral-100">Weekly Spending</h2>
                <p className="mb-4 text-sm text-neutral-400">Your expenses for the past week</p>
                <SimpleBarChart data={weeklyData} color="#10b981" />
              </Card>
            </div>
          )}

          {tab === "trends" && (
            <div className="flex flex-col gap-6">
              <Card className="p-5">
                <h2 className="mb-1 text-base font-semibold text-neutral-800 dark:text-neutral-100">Income vs Expenses</h2>
                <p className="mb-4 text-sm text-neutral-400">{trend.length}-month comparison of your income and expenses</p>
                <TrendLineChart data={trend} />
              </Card>
              <Card className="p-5">
                <h2 className="mb-1 text-base font-semibold text-neutral-800 dark:text-neutral-100">Monthly Expenses Trend</h2>
                <p className="mb-4 text-sm text-neutral-400">Track how your spending changes over time</p>
                <SimpleBarChart data={trend.map((t) => ({ label: monthLabel(t.month), value: t.expense }))} color="#3b82f6" />
              </Card>
            </div>
          )}

          {tab === "breakdown" &&
            (breakdownRows.length === 0 ? (
              <Card className="p-8 text-center text-sm text-neutral-400">No expenses recorded this month.</Card>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {breakdownRows.map((row) => (
                  <CategoryBreakdownCard key={row.category} {...row} />
                ))}
              </div>
            ))}
        </motion.div>
      </AnimatePresence>

      <Card className="p-5">
        <h2 className="mb-1 text-base font-semibold text-neutral-800 dark:text-neutral-100">Smart Insights</h2>
        <p className="mb-4 text-sm text-neutral-400">Personalized tips and observations about your spending</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {tiles.map((tile, index) => (
            <InsightTile key={tile.title} {...tile} index={index} />
          ))}
        </div>
      </Card>
    </div>
  );
}
