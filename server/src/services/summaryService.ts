import { Types } from "mongoose";
import { Expense } from "../models/Expense.js";
import { Income } from "../models/Income.js";
import { Budget } from "../models/Budget.js";
import { currentMonth, daysInMonth, previousMonth, monthRange } from "../utils/month.js";

async function sumAmount(
  model: typeof Expense | typeof Income,
  userId: string,
  dateFilter?: Record<string, unknown>
): Promise<number> {
  const match: Record<string, unknown> = { user: new Types.ObjectId(userId) };
  if (dateFilter) match.date = dateFilter;
  const [result] = await model.aggregate<{ total: number }>([
    { $match: match },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);
  return result?.total ?? 0;
}

export async function getBalance(
  userId: string
): Promise<{ income: number; expense: number; balance: number }> {
  const [income, expense] = await Promise.all([
    sumAmount(Income, userId),
    sumAmount(Expense, userId),
  ]);
  return { income, expense, balance: income - expense };
}

export async function getMonthlySummary(
  userId: string,
  month: string = currentMonth()
): Promise<{ month: string; income: number; expense: number; savings: number; remainingBalance: number }> {
  const { start, end } = monthRange(month);
  const [income, expense, { balance: remainingBalance }] = await Promise.all([
    sumAmount(Income, userId, { $gte: start, $lt: end }),
    sumAmount(Expense, userId, { $gte: start, $lt: end }),
    getBalance(userId),
  ]);
  return { month, income, expense, savings: income - expense, remainingBalance };
}

export async function getCategorySummary(
  userId: string,
  month: string = currentMonth()
): Promise<{ category: string; total: number }[]> {
  const { start, end } = monthRange(month);
  const rows = await Expense.aggregate<{ _id: string; total: number }>([
    { $match: { user: new Types.ObjectId(userId), date: { $gte: start, $lt: end } } },
    { $group: { _id: "$category", total: { $sum: "$amount" } } },
    { $sort: { total: -1 } },
  ]);
  return rows.map((r) => ({ category: r._id, total: r.total }));
}

export async function getBudgets(
  userId: string
): Promise<{ category: string; monthlyLimit: number }[]> {
  const rows = await Budget.find({ user: userId }).sort({ category: 1 }).lean();
  return rows.map((r) => ({ category: r.category, monthlyLimit: r.monthlyLimit }));
}

export async function setBudget(
  userId: string,
  category: string,
  monthlyLimit: number
): Promise<void> {
  await Budget.findOneAndUpdate(
    { user: userId, category },
    { $set: { monthlyLimit } },
    { upsert: true }
  );
}

export async function getBudgetAlerts(
  userId: string,
  month: string = currentMonth()
): Promise<{ category: string; spent: number; budget: number; overBy: number }[]> {
  const [budgets, categoryTotals] = await Promise.all([
    getBudgets(userId),
    getCategorySummary(userId, month),
  ]);
  const budgetMap = new Map(budgets.map((b) => [b.category, b.monthlyLimit]));
  const alerts: { category: string; spent: number; budget: number; overBy: number }[] = [];
  for (const row of categoryTotals) {
    const budget = budgetMap.get(row.category) ?? 0;
    if (budget > 0 && row.total > budget) {
      alerts.push({ category: row.category, spent: row.total, budget, overBy: row.total - budget });
    }
  }
  return alerts;
}

export async function calculateSavings(
  userId: string,
  category: string,
  percent: number,
  month: string = currentMonth()
): Promise<{ category: string; currentSpend: number; reducedSpend: number; savings: number }> {
  const rows = await getCategorySummary(userId, month);
  const currentSpend = rows.find((r) => r.category === category)?.total ?? 0;
  const savings = currentSpend * (percent / 100);
  return { category, currentSpend, reducedSpend: currentSpend - savings, savings };
}

export async function getSavingsPrediction(
  userId: string,
  month: string = currentMonth()
): Promise<{
  month: string;
  income: number;
  expenseSoFar: number;
  projectedExpense: number;
  projectedSavings: number;
}> {
  const summary = await getMonthlySummary(userId, month);
  const totalDays = daysInMonth(month);
  const elapsedDays = month === currentMonth() ? new Date().getUTCDate() : totalDays;
  const dailyRate = elapsedDays > 0 ? summary.expense / elapsedDays : 0;
  const projectedExpense = dailyRate * totalDays;
  return {
    month,
    income: summary.income,
    expenseSoFar: summary.expense,
    projectedExpense,
    projectedSavings: summary.income - projectedExpense,
  };
}

export async function getSpendingTrend(
  userId: string,
  month: string = currentMonth()
): Promise<{ category: string; current: number; previous: number; percentChange: number | null }[]> {
  const [currentRows, previousRows] = await Promise.all([
    getCategorySummary(userId, month),
    getCategorySummary(userId, previousMonth(month)),
  ]);
  const currentMap = new Map(currentRows.map((r) => [r.category, r.total]));
  const previousMap = new Map(previousRows.map((r) => [r.category, r.total]));
  const categories = new Set([...currentMap.keys(), ...previousMap.keys()]);

  const result = Array.from(categories, (category) => {
    const current = currentMap.get(category) ?? 0;
    const previous = previousMap.get(category) ?? 0;
    const percentChange = previous > 0 ? ((current - previous) / previous) * 100 : null;
    return { category, current, previous, percentChange };
  });
  return result.sort((a, b) => b.current - a.current);
}

export async function getHighestSpendingCategory(
  userId: string,
  month: string = currentMonth()
): Promise<{ category: string; total: number } | null> {
  const rows = await getCategorySummary(userId, month);
  return rows.length ? rows[0] : null;
}

export async function getMonthlyTrendData(
  userId: string,
  months: number = 6
): Promise<{ month: string; income: number; expense: number; savings: number }[]> {
  const chronological: string[] = [];
  let month = currentMonth();
  for (let i = 0; i < months; i++) {
    chronological.unshift(month);
    month = previousMonth(month);
  }
  return Promise.all(chronological.map((m) => getMonthlySummary(userId, m)));
}
