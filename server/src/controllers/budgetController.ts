import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { setBudgetSchema, monthQuerySchema } from "../utils/validators.js";
import * as summaryService from "../services/summaryService.js";

export const getBudgets = asyncHandler(async (req: Request, res: Response) => {
  const budgets = await summaryService.getBudgets(req.userId!);
  res.json({ budgets });
});

export const setBudget = asyncHandler(async (req: Request, res: Response) => {
  const { category, monthlyLimit } = setBudgetSchema.parse(req.body);
  await summaryService.setBudget(req.userId!, category, monthlyLimit);
  res.json({ message: "Budget updated", category, monthlyLimit });
});

export const getBudgetAlerts = asyncHandler(async (req: Request, res: Response) => {
  const { month } = monthQuerySchema.parse(req.query);
  const alerts = await summaryService.getBudgetAlerts(req.userId!, month);
  res.json({ alerts });
});
