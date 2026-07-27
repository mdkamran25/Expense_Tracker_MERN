import type { Request, Response } from "express";
import { CATEGORIES, ACCOUNTS } from "../constants.js";

export function getCategories(_req: Request, res: Response): void {
  res.json({ categories: CATEGORIES });
}

export function getAccounts(_req: Request, res: Response): void {
  res.json({ accounts: ACCOUNTS });
}
