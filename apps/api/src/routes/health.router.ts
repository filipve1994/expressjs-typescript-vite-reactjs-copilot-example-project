import { Router } from "express";
import { pool } from "@/db/client.js";

export const healthRouter = Router();
healthRouter.get("/live", (_request, response) => response.json({ status: "alive" }));
healthRouter.get("/ready", async (_request, response) => {
  await pool.query("SELECT 1");
  response.json({ status: "ready" });
});
