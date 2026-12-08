import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const schemaPath = path.join(path.dirname(fileURLToPath(import.meta.url)), "json-resume-schema.json");

export const getJsonResumeSchemaPath = (): string => schemaPath;

export const loadJsonResumeSchema = async (): Promise<object> =>
  JSON.parse(await fs.readFile(schemaPath, "utf8")) as object;
