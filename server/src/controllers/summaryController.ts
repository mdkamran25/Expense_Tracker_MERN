import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { monthQuerySchema, trendQuerySchema, calculateSavingsSchema } from "../utils/validators.js";
import * as summaryService from "../services/summaryService.js";

export const getBalance = asyncHandler(async (req: Request, res: Response) => {
  res.json(await summaryService.getBalance(req.userId!));
});

export const getMonthlySummary = asyncHandler(async (req: Request, res: Response) => {
  const { month } = monthQuerySchema.parse(req.query);
  res.json(await summaryService.getMonthlySummary(req.userId!, month));
});

export const getCategorySummary = asyncHandler(async (req: Request, res: Response) => {
  const { month } = monthQuerySchema.parse(req.query);
  res.json({ categories: await summaryService.getCategorySummary(req.userId!, month) });
});

export const getSpendingTrend = asyncHandler(async (req: Request, res: Response) => {
  const { month } = monthQuerySchema.parse(req.query);
  res.json({ trend: await summaryService.getSpendingTrend(req.userId!, month) });
});

export const getHighestSpendingCategory = asyncHandler(async (req: Request, res: Response) => {
  const { month } = monthQuerySchema.parse(req.query);
  res.json({ highest: await summaryService.getHighestSpendingCategory(req.userId!, month) });
});

export const getSavingsPrediction = asyncHandler(async (req: Request, res: Response) => {
  const { month } = monthQuerySchema.parse(req.query);
  res.json(await summaryService.getSavingsPrediction(req.userId!, month));
});

export const calculateSavings = asyncHandler(async (req: Request, res: Response) => {
  const { category, percent, month } = calculateSavingsSchema.parse(req.query);
  res.json(await summaryService.calculateSavings(req.userId!, category, percent, month));
});

export const getMonthlyTrendData = asyncHandler(async (req: Request, res: Response) => {
  const { months } = trendQuerySchema.parse(req.query);
  res.json({ trend: await summaryService.getMonthlyTrendData(req.userId!, months) });
});
