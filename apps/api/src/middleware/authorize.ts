import type { NextFunction, Request, Response } from "express";
import { AppError } from "./app-error.js";

export const requireRole = (...roles: string[]) =>
  (request: Request, _response: Response, next: NextFunction): void => {
    const allowed = roles.some((role) => request.user?.roles.includes(role));
    if (!allowed) {
      next(new AppError(403, "FORBIDDEN", "Insufficient role permissions"));
      return;
    }
    next();
  };
