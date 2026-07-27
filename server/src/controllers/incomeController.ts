import type { Request, Response } from "express";
import { z } from "zod";
import { Income } from "../models/Income.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { addIncomeSchema } from "../utils/validators.js";

const listQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(20),
});

export const addIncome = asyncHandler(async (req: Request, res: Response) => {
  const parsed = addIncomeSchema.parse(req.body);
  const income = await Income.create({ ...parsed, user: req.userId });
  res.status(201).json({ income });
});

export const listIncome = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit } = listQuerySchema.parse(req.query);
  const skip = (page - 1) * limit;
  const [income, total] = await Promise.all([
    Income.find({ user: req.userId }).sort({ date: -1, _id: -1 }).skip(skip).limit(limit),
    Income.countDocuments({ user: req.userId }),
  ]);
  res.json({ income, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
});

export const deleteIncome = asyncHandler(async (req: Request, res: Response) => {
  const income = await Income.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!income) throw new ApiError(404, "Income entry not found");
  res.json({ message: "Income deleted", id: req.params.id });
});
