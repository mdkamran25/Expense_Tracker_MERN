import { Router } from "express";
import { addIncome, listIncome, deleteIncome } from "../controllers/incomeController.js";

const router = Router();

router.post("/", addIncome);
router.get("/", listIncome);
router.delete("/:id", deleteIncome);

export default router;
