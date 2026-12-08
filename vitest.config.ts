import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: false,
    environment: "node",
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov", "html"],
      thresholds: { statements: 80, branches: 80, functions: 80, lines: 80 }
    }
  },
  resolve: {
    alias: {
      "@api": "/apps/api/src",
      "@shared": "/packages/shared/src"
    }
  }
});
