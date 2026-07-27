import type { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt.js";
import { ApiError } from "../utils/ApiError.js";

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

export function protect(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new ApiError(401, "Not authorized — missing token");
  }

  try {
    const payload = verifyToken(header.slice("Bearer ".length));
    req.userId = payload.sub;
    next();
  } catch {
    throw new ApiError(401, "Not authorized — invalid or expired token");
  }
}
