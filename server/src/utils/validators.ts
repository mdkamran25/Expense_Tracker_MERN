import { z } from "zod";
import { CATEGORIES, ACCOUNTS } from "../constants.js";

const isoDate = z.string().refine((value) => !Number.isNaN(Date.parse(value)), {
  message: "date must be a valid date string (e.g. 2026-07-07)",
});

const yearMonth = z
  .string()
  .regex(/^\d{4}-\d{2}$/)
  .optional();

export const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const addExpenseSchema = z.object({
  amount: z.number().positive(),
  category: z.enum(CATEGORIES),
  description: z.string().optional().default(""),
  date: isoDate,
  account: z.enum(ACCOUNTS).optional().default("Cash"),
  tags: z.array(z.string()).optional().default([]),
});

export const editExpenseSchema = z.object({
  amount: z.number().positive().optional(),
  category: z.enum(CATEGORIES).optional(),
  description: z.string().optional(),
  date: isoDate.optional(),
  account: z.enum(ACCOUNTS).optional(),
  tags: z.array(z.string()).optional(),
});

export const searchExpensesSchema = z.object({
  keyword: z.string().optional(),
  category: z.enum(CATEGORIES).optional(),
  account: z.enum(ACCOUNTS).optional(),
  tag: z.string().optional(),
  dateFrom: isoDate.optional(),
  dateTo: isoDate.optional(),
  minAmount: z.coerce.number().nonnegative().optional(),
  maxAmount: z.coerce.number().nonnegative().optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});

export const addIncomeSchema = z.object({
  amount: z.number().positive(),
  source: z.string().min(1),
  date: isoDate,
  account: z.enum(ACCOUNTS).optional().default("Cash"),
});

export const setBudgetSchema = z.object({
  category: z.enum(CATEGORIES),
  monthlyLimit: z.number().nonnegative(),
});

export const addRecurringExpenseSchema = z.object({
  amount: z.number().positive(),
  category: z.enum(CATEGORIES),
  description: z.string().optional().default(""),
  account: z.enum(ACCOUNTS).optional().default("Cash"),
  tags: z.array(z.string()).optional().default([]),
  dayOfMonth: z.number().int().min(1).max(31),
});

export const monthQuerySchema = z.object({
  month: yearMonth,
});

export const trendQuerySchema = z.object({
  months: z.coerce.number().int().min(2).max(24).optional().default(6),
});

export const calculateSavingsSchema = z.object({
  category: z.enum(CATEGORIES),
  percent: z.coerce.number().positive().max(100),
  month: yearMonth,
});
