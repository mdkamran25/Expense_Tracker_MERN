export const CATEGORIES = [
  "Food",
  "Travel",
  "Shopping",
  "Bills",
  "Entertainment",
  "Health",
  "Education",
  "Investment",
  "Others",
] as const;
export type Category = (typeof CATEGORIES)[number];

export const ACCOUNTS = ["Cash", "Bank", "UPI", "Credit Card"] as const;
export type Account = (typeof ACCOUNTS)[number];

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface Expense {
  _id: string;
  amount: number;
  category: Category;
  description: string;
  date: string;
  account: Account;
  tags: string[];
  recurringSourceId?: string | null;
  createdAt: string;
}

export interface Income {
  _id: string;
  amount: number;
  source: string;
  date: string;
  account: Account;
  createdAt: string;
}

export interface Budget {
  category: Category;
  monthlyLimit: number;
}

export interface BudgetAlert {
  category: Category;
  spent: number;
  budget: number;
  overBy: number;
}

export interface RecurringExpense {
  _id: string;
  amount: number;
  category: Category;
  description: string;
  account: Account;
  tags: string[];
  dayOfMonth: number;
  active: boolean;
  lastGeneratedMonth: string | null;
}

export interface MonthlySummary {
  month: string;
  income: number;
  expense: number;
  savings: number;
  remainingBalance: number;
}

export interface CategoryTotal {
  category: Category;
  total: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface SpendingTrendRow {
  category: Category;
  current: number;
  previous: number;
  percentChange: number | null;
}
