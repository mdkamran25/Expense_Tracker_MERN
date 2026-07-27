import { api } from "../lib/api";
import type { Account, Income, Pagination } from "../types";

export interface AddIncomeInput {
  amount: number;
  source: string;
  date: string;
  account?: Account;
}

export async function listIncome(page = 1, limit = 20) {
  const { data } = await api.get<{ income: Income[]; pagination: Pagination }>("/income", {
    params: { page, limit },
  });
  return data;
}

export async function addIncome(input: AddIncomeInput) {
  const { data } = await api.post<{ income: Income }>("/income", input);
  return data.income;
}

export async function deleteIncome(id: string) {
  await api.delete(`/income/${id}`);
}
