import type { NextFunction, Request, Response } from "express";
import { resumeService } from "./resume.service.js";
import { AppError } from "@/middleware/app-error.js";

const userContext = (request: Request) => {
  if (!request.user) throw new AppError(401, "UNAUTHENTICATED", "Authentication required");
  return request.user;
};

export const resumeController = {
  list: async (request: Request, response: Response): Promise<void> => {
    const user = userContext(request);
    response.json({ data: await resumeService.list(user.id, user.roles) });
  },
  get: async (request: Request, response: Response): Promise<void> => {
    const user = userContext(request);
    response.json({ data: await resumeService.get(user.id, user.roles, request.params.id!) });
  },
  create: async (request: Request, response: Response): Promise<void> => {
    const user = userContext(request);
    const record = await resumeService.create(user.id, request.body);
    response.status(201).location(`/api/v1/resumes/${record.id}`).json({ data: record });
  },
  update: async (request: Request, response: Response): Promise<void> => {
    const user = userContext(request);
    response.json({ data: await resumeService.update(user.id, user.roles, request.params.id!, request.body) });
  },
  remove: async (request: Request, response: Response): Promise<void> => {
    const user = userContext(request);
    await resumeService.remove(user.id, user.roles, request.params.id!);
    response.status(204).end();
  },
  publicBySlug: async (request: Request, response: Response, _next: NextFunction): Promise<void> => {
    response.setHeader("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
    response.json({ data: await resumeService.publicBySlug(request.params.slug!) });
  }
};
