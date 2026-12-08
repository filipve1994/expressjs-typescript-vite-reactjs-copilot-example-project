import { Router } from "express";
import { authenticate } from "@/middleware/authenticate.js";
import { validateBody } from "@/middleware/validate.js";
import { createResumeSchema, updateResumeSchema } from "./resume.schema.js";
import { resumeController } from "./resume.controller.js";

export const resumeRouter = Router();
resumeRouter.get("/public/resumes/:slug", resumeController.publicBySlug);
resumeRouter.use(authenticate);
resumeRouter.get("/resumes", resumeController.list);
resumeRouter.post("/resumes", validateBody(createResumeSchema), resumeController.create);
resumeRouter.get("/resumes/:id", resumeController.get);
resumeRouter.patch("/resumes/:id", validateBody(updateResumeSchema), resumeController.update);
resumeRouter.delete("/resumes/:id", resumeController.remove);
