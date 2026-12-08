import { describe, expect, it } from "vitest";
import { createResumeSchema, updateResumeSchema } from "../src/domains/resumes/resume.schema.js";

describe("resume request schemas", () => {
  it("accepts a JSON Resume create request", () => {
    expect(createResumeSchema.safeParse({ title: "CV", resume: { basics: { name: "Ada" } } }).success).toBe(true);
  });
  it("requires a version on updates", () => {
    expect(updateResumeSchema.safeParse({ title: "Updated" }).success).toBe(false);
    expect(updateResumeSchema.safeParse({ title: "Updated", version: 1 }).success).toBe(true);
  });
});
