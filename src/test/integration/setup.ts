import { afterAll } from "vitest";
import { pool } from "@/lib/db";

// Close the shared pool so the worker can exit.
afterAll(async () => {
  await pool.end();
  (globalThis as { pgPool?: unknown }).pgPool = undefined;
});
