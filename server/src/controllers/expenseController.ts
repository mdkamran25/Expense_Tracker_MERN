import type { Request, Response } from "express";
import { Expense } from "../models/Expense.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { addExpenseSchema, editExpenseSchema, searchExpensesSchema } from "../utils/validators.js";

export const addExpense = asyncHandler(async (req: Request, res: Response) => {
  const parsed = addExpenseSchema.parse(req.body);
  const expense = await Expense.create({ ...parsed, user: req.userId });
  res.status(201).json({ expense });
});

export const searchExpenses = asyncHandler(async (req: Request, res: Response) => {
  const filters = searchExpensesSchema.parse(req.query);
  const query: Record<string, unknown> = { user: req.userId };

  if (filters.keyword) query.description = { $regex: filters.keyword, $options: "i" };
  if (filters.category) query.category = filters.category;
  if (filters.account) query.account = filters.account;
  if (filters.tag) query.tags = filters.tag;
  if (filters.dateFrom || filters.dateTo) {
    query.date = {
      ...(filters.dateFrom ? { $gte: new Date(filters.dateFrom) } : {}),
      ...(filters.dateTo ? { $lte: new Date(filters.dateTo) } : {}),
    };
  }
  if (filters.minAmount !== undefined || filters.maxAmount !== undefined) {
    query.amount = {
      ...(filters.minAmount !== undefined ? { $gte: filters.minAmount } : {}),
      ...(filters.maxAmount !== undefined ? { $lte: filters.maxAmount } : {}),
    };
  }

  const skip = (filters.page - 1) * filters.limit;
  const [expenses, total] = await Promise.all([
    Expense.find(query).sort({ date: -1, _id: -1 }).skip(skip).limit(filters.limit),
    Expense.countDocuments(query),
  ]);

  res.json({
    expenses,
    pagination: { page: filters.page, limit: filters.limit, total, pages: Math.ceil(total / filters.limit) },
  });
});

export const editExpense = asyncHandler(async (req: Request, res: Response) => {
  const parsed = editExpenseSchema.parse(req.body);
  const expense = await Expense.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    { $set: parsed },
    { new: true }
  );
  if (!expense) throw new ApiError(404, "Expense not found");
  res.json({ expense });
});

export const deleteExpense = asyncHandler(async (req: Request, res: Response) => {
  const expense = await Expense.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!expense) throw new ApiError(404, "Expense not found");
  res.json({ message: "Expense deleted", id: req.params.id });
});
