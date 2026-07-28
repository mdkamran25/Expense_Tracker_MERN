import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Save, X, Pencil, Target, Wallet, PiggyBank, Lightbulb } from "lucide-react";
import { Card } from "../components/ui/Card";
import { Spinner } from "../components/ui/Spinner";
import { Button } from "../components/ui/Button";
import { StatCard } from "../components/ui/StatCard";
import { CategoryIconAvatar } from "../components/ui/CategoryIconAvatar";
import * as budgetsApi from "../api/budgets";
import * as summaryApi from "../api/summary";
import { CATEGORIES, type Category } from "../types";
import { cleanAmountInput, formatAmountInput, formatCurrency } from "../lib/format";
import { apiErrorMessage } from "../lib/api";
import { useToast } from "../context/ToastContext";

const TIPS = [
  "Follow the 50/30/20 rule: 50% needs, 30% wants, 20% savings",
  "Review and adjust your budgets monthly based on spending patterns",
  "Set aside an emergency fund of 3-6 months of expenses",
  "Track your progress weekly to stay on top of your spending",
];

export function BudgetsPage() {
  const { showToast } = useToast();
  const [isLoading, setIsLoading] = useState(true);
  const [limits, setLimits] = useState<Record<Category, number>>({} as Record<Category, number>);
  const [spent, setSpent] = useState<Record<Category, number>>({} as Record<Category, number>);
  const [drafts, setDrafts] = useState<Record<Category, string>>({} as Record<Category, string>);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [savingCategory, setSavingCategory] = useState<Category | null>(null);

  async function refresh() {
    setIsLoading(true);
    const [budgets, categories] = await Promise.all([budgetsApi.getBudgets(), summaryApi.getCategorySummary()]);
    const limitsMap = Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<Category, number>;
    budgets.forEach((b) => (limitsMap[b.category] = b.monthlyLimit));
    const spentMap = Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<Category, number>;
    categories.forEach((c) => (spentMap[c.category] = c.total));
    setLimits(limitsMap);
    setSpent(spentMap);
    setDrafts(Object.fromEntries(CATEGORIES.map((c) => [c, String(limitsMap[c])])) as Record<Category, string>);
    setIsLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  async function handleSave(category: Category) {
    const value = Number(drafts[category]);
    if (Number.isNaN(value) || value < 0) {
      showToast("error", "Enter a valid budget amount");
      return;
    }
    setSavingCategory(category);
    try {
      await budgetsApi.setBudget(category, value);
      setLimits((prev) => ({ ...prev, [category]: value }));
      showToast("success", `${category} budget updated`);
      setEditingCategory(null);
    } catch (err) {
      showToast("error", apiErrorMessage(err));
    } finally {
      setSavingCategory(null);
    }
  }

  if (isLoading) return <Spinner label="Loading budgets…" />;

  const totalBudget = CATEGORIES.reduce((sum, c) => sum + (limits[c] ?? 0), 0);
  const totalSpent = CATEGORIES.reduce((sum, c) => sum + (spent[c] ?? 0), 0);
  const remaining = totalBudget - totalSpent;
  const overallPct = totalBudget > 0 ? Math.min(100, (totalSpent / totalBudget) * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-neutral-900 dark:text-neutral-50">Budgets</h1>
        <p className="text-sm text-neutral-400">Manage your spending categories and set monthly budgets.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Total Budget" value={totalBudget} icon={Target} tone="brand" index={0} />
        <StatCard label="Total Spent" value={totalSpent} icon={Wallet} tone="critical" index={1} />
        <StatCard label="Remaining" value={remaining} icon={PiggyBank} tone="good" index={2} />
      </div>

      <Card className="p-5">
        <h2 className="mb-1 text-base font-semibold text-neutral-800 dark:text-neutral-100">Overall Budget Progress</h2>
        <p className="mb-4 text-sm text-neutral-400">
          You've spent {overallPct.toFixed(1)}% of your total budget
        </p>
        <div className="h-3 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
          <motion.div
            className={`h-full rounded-full ${overallPct >= 100 ? "bg-red-500" : "bg-brand-600"}`}
            initial={{ width: 0 }}
            animate={{ width: `${overallPct}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        </div>
        <div className="mt-2 flex items-center justify-between text-xs text-neutral-400">
          <span>{formatCurrency(totalSpent)} spent</span>
          <span>{formatCurrency(totalBudget)} budget</span>
        </div>
      </Card>

      <Card className="p-5">
        <h2 className="mb-1 text-base font-semibold text-neutral-800 dark:text-neutral-100">Budget by Category</h2>
        <p className="mb-4 text-sm text-neutral-400">Set and track budgets for each spending category</p>

        <div className="flex flex-col divide-y divide-neutral-100 dark:divide-neutral-800">
          {CATEGORIES.map((category, index) => {
            const limit = limits[category] ?? 0;
            const spentAmount = spent[category] ?? 0;
            const pct = limit > 0 ? Math.min(100, (spentAmount / limit) * 100) : 0;
            const isOver = limit > 0 && spentAmount > limit;
            const isEditing = editingCategory === category;

            return (
              <motion.div
                key={category}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03, duration: 0.3 }}
                className="py-4 first:pt-0 last:pb-0"
              >
                <div className="flex items-start gap-3">
                  <CategoryIconAvatar category={category} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium text-neutral-800 dark:text-neutral-100">{category}</span>
                      {!isEditing && (
                        <button
                          onClick={() => setEditingCategory(category)}
                          className="shrink-0 rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-brand-600 dark:hover:bg-neutral-800"
                          aria-label={`Edit ${category} budget`}
                        >
                          <Pencil size={15} />
                        </button>
                      )}
                    </div>

                    {isEditing ? (
                      <div className="mt-2 flex items-center gap-2">
                        <input
                          type="text"
                          inputMode="decimal"
                          autoFocus
                          value={formatAmountInput(drafts[category] ?? "")}
                          onChange={(e) =>
                            setDrafts((prev) => ({ ...prev, [category]: cleanAmountInput(e.target.value) }))
                          }
                          className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20 dark:border-neutral-700 dark:bg-neutral-900"
                        />
                        <Button size="sm" onClick={() => handleSave(category)} isLoading={savingCategory === category}>
                          <Save size={14} />
                        </Button>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setDrafts((prev) => ({ ...prev, [category]: String(limit) }));
                            setEditingCategory(null);
                          }}
                        >
                          <X size={14} />
                        </Button>
                      </div>
                    ) : (
                      <>
                        <p className="mt-0.5 text-sm text-neutral-400">
                          {formatCurrency(spentAmount)} of {limit > 0 ? formatCurrency(limit) : "no limit"}
                          {limit > 0 && (
                            <span className={isOver ? "text-red-500" : "text-emerald-600 dark:text-emerald-400"}>
                              {" "}
                              ({formatCurrency(Math.abs(limit - spentAmount))} {isOver ? "over" : "left"})
                            </span>
                          )}
                        </p>
                        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                          <motion.div
                            className={`h-full rounded-full ${isOver ? "bg-red-500" : "bg-emerald-500"}`}
                            initial={{ width: 0 }}
                            animate={{ width: `${limit > 0 ? pct : 0}%` }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                          />
                        </div>
                        <p className="mt-1 text-xs text-neutral-400">{limit > 0 ? pct.toFixed(1) : "0.0"}% used</p>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </Card>

      <Card className="border-brand-100 bg-brand-50/60 p-5 dark:border-brand-500/20 dark:bg-brand-500/10">
        <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-neutral-800 dark:text-neutral-100">
          <Lightbulb size={18} className="text-brand-600 dark:text-brand-400" />
          Budget Tips
        </h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-neutral-600 dark:text-neutral-300">
          {TIPS.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
