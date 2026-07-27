import { api } from "../lib/api";
import type { Category, CategoryTotal, MonthlySummary, SpendingTrendRow } from "../types";

export async function getBalance() {
  const { data } = await api.get<{ income: number; expense: number; balance: number }>(
    "/summary/balance"
  );
  return data;
}

export async function getMonthlySummary(month?: string) {
  const { data } = await api.get<MonthlySummary>("/summary/monthly", { params: { month } });
  return data;
}

export async function getCategorySummary(month?: string) {
  const { data } = await api.get<{ categories: CategoryTotal[] }>("/summary/category", {
    params: { month },
  });
  return data.categories;
}

export async function getSpendingTrend(month?: string) {
  const { data } = await api.get<{ trend: SpendingTrendRow[] }>("/summary/spending-trend", {
    params: { month },
  });
  return data.trend;
}

export async function getHighestSpendingCategory(month?: string) {
  const { data } = await api.get<{ highest: CategoryTotal | null }>("/summary/highest-category", {
    params: { month },
  });
  return data.highest;
}

export async function getSavingsPrediction(month?: string) {
  const { data } = await api.get<{
    month: string;
    income: number;
    expenseSoFar: number;
    projectedExpense: number;
    projectedSavings: number;
  }>("/summary/savings-prediction", { params: { month } });
  return data;
}

export async function calculateSavings(category: Category, percent: number, month?: string) {
  const { data } = await api.get<{
    category: Category;
    currentSpend: number;
    reducedSpend: number;
    savings: number;
  }>("/summary/calculate-savings", { params: { category, percent, month } });
  return data;
}

export async function getMonthlyTrend(months = 6) {
  const { data } = await api.get<{ trend: MonthlySummary[] }>("/summary/trend", {
    params: { months },
  });
  return data.trend;
}
