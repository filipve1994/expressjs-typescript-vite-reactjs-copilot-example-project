import { randomUUID } from "node:crypto";
import type { CreateResumeRequest, JsonResumeDocument, ResumeRecord, UpdateResumeRequest } from "@shared/index.js";
import { env } from "@/config/env.js";
import { AppError } from "@/middleware/app-error.js";
import { resumeRepository } from "./resume.repository.js";
import { validateJsonResume } from "./resume.validator.js";

const slugify = (text: string): string => text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 100) || randomUUID();
const isAdmin = (roles: string[]): boolean => roles.includes(env.ADMIN_ROLE);

export const resumeService = {
  list: async (subject: string, roles: string[]): Promise<ResumeRecord[]> =>
    isAdmin(roles) ? resumeRepository.listAll() : resumeRepository.list(subject),

  get: async (subject: string, roles: string[], id: string): Promise<ResumeRecord> => {
    if (isAdmin(roles)) {
      const all = await resumeRepository.listAll();
      const found = all.find((resume) => resume.id === id);
      if (found) return found;
    } else {
      const found = await resumeRepository.findOwned(subject, id);
      if (found) return found;
    }
    throw new AppError(404, "RESUME_NOT_FOUND", "Resume not found");
  },

  create: async (subject: string, input: CreateResumeRequest): Promise<ResumeRecord> => {
    validateJsonResume(input.resume);
    const slug = input.slug ?? slugify(input.title);
    return resumeRepository.create({
      ownerSubject: subject,
      title: input.title,
      slug,
      visibility: input.visibility ?? "private",
      resume: input.resume
    });
  },

  update: async (subject: string, roles: string[], id: string, input: UpdateResumeRequest): Promise<ResumeRecord> => {
    const current = await resumeService.get(subject, roles, id);
    if (current.ownerSubject !== subject && !isAdmin(roles)) {
      throw new AppError(403, "FORBIDDEN", "You cannot modify this resume");
    }
    if (input.version === undefined) {
      throw new AppError(428, "VERSION_REQUIRED", "Include the current resume version to prevent overwriting edits");
    }
    if (input.resume) validateJsonResume(input.resume);
    const updated = await resumeRepository.update({
      ownerSubject: current.ownerSubject,
      id,
      version: input.version,
      title: input.title,
      slug: input.slug,
      visibility: input.visibility,
      resume: input.resume
    });
    if (!updated) throw new AppError(409, "VERSION_CONFLICT", "Resume changed since it was loaded; refresh and retry");
    return updated;
  },

  remove: async (subject: string, roles: string[], id: string): Promise<void> => {
    const current = await resumeService.get(subject, roles, id);
    if (current.ownerSubject !== subject && !isAdmin(roles)) {
      throw new AppError(403, "FORBIDDEN", "You cannot delete this resume");
    }
    await resumeRepository.remove(current.ownerSubject, id);
  },

  publicBySlug: async (slug: string): Promise<JsonResumeDocument> => {
    const record = await resumeRepository.findPublic(slug);
    if (!record) throw new AppError(404, "RESUME_NOT_FOUND", "Public resume not found");
    return record.resume;
  }
};
