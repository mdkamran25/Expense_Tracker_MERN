import { api } from "../lib/api";
import type { Budget, BudgetAlert, Category } from "../types";

export async function getBudgets() {
  const { data } = await api.get<{ budgets: Budget[] }>("/budgets");
  return data.budgets;
}

export async function setBudget(category: Category, monthlyLimit: number) {
  const { data } = await api.post<{ category: Category; monthlyLimit: number }>("/budgets", {
    category,
    monthlyLimit,
  });
  return data;
}

export async function getBudgetAlerts(month?: string) {
  const { data } = await api.get<{ alerts: BudgetAlert[] }>("/budgets/alerts", {
    params: { month },
  });
  return data.alerts;
}
