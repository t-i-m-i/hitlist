import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { getTestDatabaseUrl } from "./src/test/integration/test-env.ts";

export default defineConfig({
  plugins: [react()],
  resolve: {
    tsconfigPaths: true,
    alias: {
      // The real package throws outside of a server bundle.
      "server-only": path.resolve("src/test/stubs/server-only.ts"),
    },
  },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: ["src/**/*.test.{ts,tsx}"],
          exclude: ["src/**/*.integration.test.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: ["src/**/*.integration.test.ts"],
          globalSetup: ["src/test/integration/global-setup.ts"],
          setupFiles: ["src/test/integration/setup.ts"],
          // All files share one database.
          fileParallelism: false,
          env: { DATABASE_URL: getTestDatabaseUrl() },
        },
      },
    ],
  },
});
