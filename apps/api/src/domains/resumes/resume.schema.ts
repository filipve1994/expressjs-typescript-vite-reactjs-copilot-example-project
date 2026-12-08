import { z } from "zod";

const isoDate = z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/);

const createResumeSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120).optional(),
  visibility: z.enum(["private", "public", "unlisted"]).default("private"),
  resume: z.record(z.string(), z.unknown())
});

const updateResumeSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120).optional(),
  visibility: z.enum(["private", "public", "unlisted"]).optional(),
  resume: z.record(z.string(), z.unknown()).optional(),
  version: z.number().int().positive().optional()
}).refine((value) => Object.keys(value).length > 0, "At least one field must be provided");

export { createResumeSchema, updateResumeSchema, isoDate };
