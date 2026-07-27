import { api } from "../lib/api";
import type { Account, Category, Expense, Pagination } from "../types";

export interface ExpenseFilters {
  keyword?: string;
  category?: Category;
  account?: Account;
  tag?: string;
  dateFrom?: string;
  dateTo?: string;
  minAmount?: number;
  maxAmount?: number;
  page?: number;
  limit?: number;
}

export interface AddExpenseInput {
  amount: number;
  category: Category;
  description?: string;
  date: string;
  account?: Account;
  tags?: string[];
}

export async function searchExpenses(filters: ExpenseFilters = {}) {
  const { data } = await api.get<{ expenses: Expense[]; pagination: Pagination }>("/expenses", {
    params: filters,
  });
  return data;
}

export async function addExpense(input: AddExpenseInput) {
  const { data } = await api.post<{ expense: Expense }>("/expenses", input);
  return data.expense;
}

export async function editExpense(id: string, input: Partial<AddExpenseInput>) {
  const { data } = await api.patch<{ expense: Expense }>(`/expenses/${id}`, input);
  return data.expense;
}

export async function deleteExpense(id: string) {
  await api.delete(`/expenses/${id}`);
}
