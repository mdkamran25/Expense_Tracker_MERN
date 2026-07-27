import type { Request, Response } from "express";
import { RecurringExpense } from "../models/RecurringExpense.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { addRecurringExpenseSchema } from "../utils/validators.js";
import { processRecurringExpenses } from "../services/recurringService.js";

export const addRecurring = asyncHandler(async (req: Request, res: Response) => {
  const parsed = addRecurringExpenseSchema.parse(req.body);
  const rule = await RecurringExpense.create({ ...parsed, user: req.userId });
  res.status(201).json({ recurring: rule });
});

export const listRecurring = asyncHandler(async (req: Request, res: Response) => {
  const rules = await RecurringExpense.find({ user: req.userId, active: true }).sort({ dayOfMonth: 1 });
  res.json({ recurring: rules });
});

export const deleteRecurring = asyncHandler(async (req: Request, res: Response) => {
  const rule = await RecurringExpense.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    { $set: { active: false } },
    { new: true }
  );
  if (!rule) throw new ApiError(404, "Recurring expense not found");
  res.json({ message: "Recurring expense removed", id: req.params.id });
});

export const processRecurring = asyncHandler(async (req: Request, res: Response) => {
  const generated = await processRecurringExpenses(req.userId!);
  res.json({ generated, count: generated.length });
});
