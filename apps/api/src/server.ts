import { app } from "@/app.js";
import { env } from "@/config/env.js";
import { pool } from "@/db/client.js";

const server = app.listen(env.PORT, () => {
  console.info(`API listening on port ${env.PORT}`);
});

const shutdown = (signal: string): void => {
  console.info(`Received ${signal}; shutting down`);
  server.close((error) => {
    void pool.end().then(() => process.exit(error ? 1 : 0));
  });
  setTimeout(() => process.exit(1), 10_000).unref();
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
