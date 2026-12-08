import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.url(),
  KEYCLOAK_ISSUER: z.url(),
  KEYCLOAK_AUDIENCE: z.string().min(1),
  KEYCLOAK_REQUIRED_ROLES: z.string().default("resume-user"),
  CORS_ORIGIN: z.string().default("http://localhost:5173"),
  JWT_CLOCK_SKEW_SECONDS: z.coerce.number().int().nonnegative().default(60),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info")
});

export const env = envSchema.parse(process.env);
