import Ajv, { type ValidateFunction } from "ajv";
import addFormats from "ajv-formats";
import type { JsonResumeDocument } from "@shared/index.js";
import { AppError } from "@/middleware/app-error.js";
import schema from "./json-resume-schema.json" with { type: "json" };

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
const validator: ValidateFunction = ajv.compile(schema);

export const validateJsonResume = (value: JsonResumeDocument): void => {
  if (!validator(value)) {
    throw new AppError(422, "INVALID_JSON_RESUME", "Resume does not match the JSON Resume schema", validator.errors);
  }
};
