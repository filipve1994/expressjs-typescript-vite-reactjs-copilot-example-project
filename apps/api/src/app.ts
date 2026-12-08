import cors from "cors";
import express from "express";
import helmet from "helmet";
import pinoHttp from "pino-http";
import { env } from "@/config/env.js";
import { resumeRouter } from "@/domains/resumes/resume.router.js";
import { errorHandler } from "@/middleware/error-handler.js";
import { healthRouter } from "@/routes/health.router.js";

export const app = express();
const corsOrigins = env.CORS_ORIGIN.split(",").map((origin) => origin.trim());

app.disable("x-powered-by");
app.use(helmet());
app.use(cors({ origin: corsOrigins, credentials: false }));
app.use(express.json({ limit: "1mb", strict: true }));
app.use(pinoHttp({ redact: ["req.headers.authorization", "req.headers.cookie"] }));
app.use("/health", healthRouter);
app.use("/api/v1", resumeRouter);
app.use((_request, _response, next) => next(Object.assign(new Error("Not found"), { status: 404 })));
app.use(errorHandler);
