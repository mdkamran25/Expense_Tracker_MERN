import { Router } from "express";
import {
  getBalance,
  getMonthlySummary,
  getCategorySummary,
  getSpendingTrend,
  getHighestSpendingCategory,
  getSavingsPrediction,
  calculateSavings,
  getMonthlyTrendData,
} from "../controllers/summaryController.js";

const router = Router();

router.get("/balance", getBalance);
router.get("/monthly", getMonthlySummary);
router.get("/category", getCategorySummary);
router.get("/spending-trend", getSpendingTrend);
router.get("/highest-category", getHighestSpendingCategory);
router.get("/savings-prediction", getSavingsPrediction);
router.get("/calculate-savings", calculateSavings);
router.get("/trend", getMonthlyTrendData);

export default router;
