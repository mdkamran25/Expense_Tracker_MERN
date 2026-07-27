import express from "express";
import cors from "cors";
import { protect } from "./middleware/auth.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import expenseRoutes from "./routes/expenseRoutes.js";
import incomeRoutes from "./routes/incomeRoutes.js";
import budgetRoutes from "./routes/budgetRoutes.js";
import recurringRoutes from "./routes/recurringRoutes.js";
import summaryRoutes from "./routes/summaryRoutes.js";
import metaRoutes from "./routes/metaRoutes.js";

export function createApp() {
  const app = express();

  app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? "http://localhost:5173" }));
  app.use(express.json());

  app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

  app.use("/api/auth", authRoutes);
  app.use("/api/meta", metaRoutes);

  // Everything below requires a valid JWT.
  app.use("/api/expenses", protect, expenseRoutes);
  app.use("/api/income", protect, incomeRoutes);
  app.use("/api/budgets", protect, budgetRoutes);
  app.use("/api/recurring", protect, recurringRoutes);
  app.use("/api/summary", protect, summaryRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
