import { Router } from "express";
import { getCategories, getAccounts } from "../controllers/metaController.js";

const router = Router();

router.get("/categories", getCategories);
router.get("/accounts", getAccounts);

export default router;
