import { Router } from "express";
import { getBudgets, setBudget, getBudgetAlerts } from "../controllers/budgetController.js";

const router = Router();

router.get("/", getBudgets);
router.post("/", setBudget);
router.get("/alerts", getBudgetAlerts);

export default router;
