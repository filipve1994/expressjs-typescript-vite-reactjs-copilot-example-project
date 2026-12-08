import type { NextFunction, Request, Response } from "express";
import { verifyKeycloakToken } from "@/config/keycloak.js";
import { AppError } from "./app-error.js";

export const authenticate = async (request: Request, _response: Response, next: NextFunction): Promise<void> => {
  try {
    const header = request.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      throw new AppError(401, "UNAUTHENTICATED", "Missing bearer token");
    }

    request.user = await verifyKeycloakToken(header.slice("Bearer ".length));
    next();
  } catch (error) {
    next(error instanceof AppError ? error : new AppError(401, "INVALID_TOKEN", "Invalid or expired bearer token"));
  }
};
