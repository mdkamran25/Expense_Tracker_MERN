import { Router } from "express";
import {
  addRecurring,
  listRecurring,
  deleteRecurring,
  processRecurring,
} from "../controllers/recurringController.js";

const router = Router();

router.post("/", addRecurring);
router.get("/", listRecurring);
router.delete("/:id", deleteRecurring);
router.post("/process", processRecurring);

export default router;
