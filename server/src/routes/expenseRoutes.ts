import { Router } from "express";
import { addExpense, searchExpenses, editExpense, deleteExpense } from "../controllers/expenseController.js";

const router = Router();

router.post("/", addExpense);
router.get("/", searchExpenses);
router.patch("/:id", editExpense);
router.delete("/:id", deleteExpense);

export default router;
