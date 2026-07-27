import { api } from "../lib/api";
import type { Account, Category, Expense, RecurringExpense } from "../types";

export interface AddRecurringInput {
  amount: number;
  category: Category;
  description?: string;
  account?: Account;
  tags?: string[];
  dayOfMonth: number;
}

export async function listRecurring() {
  const { data } = await api.get<{ recurring: RecurringExpense[] }>("/recurring");
  return data.recurring;
}

export async function addRecurring(input: AddRecurringInput) {
  const { data } = await api.post<{ recurring: RecurringExpense }>("/recurring", input);
  return data.recurring;
}

export async function deleteRecurring(id: string) {
  await api.delete(`/recurring/${id}`);
}

export async function processRecurring() {
  const { data } = await api.post<{ generated: Expense[]; count: number }>("/recurring/process");
  return data;
}
