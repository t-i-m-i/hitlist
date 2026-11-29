import "server-only";
import { Pool, type QueryResultRow } from "pg";
import { config } from "@/lib/config";
import { toAppError } from "./errors";

// Reuse one pool across hot reloads in dev, otherwise every reload opens a new one.
const globalForPool = globalThis as unknown as { pgPool?: Pool };

export const pool =
  globalForPool.pgPool ?? new Pool({ connectionString: config.DATABASE_URL });

if (config.NODE_ENV !== "production") globalForPool.pgPool = pool;

export async function query<T extends QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  try {
    const result = await pool.query<T>(text, params);
    return result.rows;
  } catch (err) {
    throw toAppError(err);
  }
}

export { withTransaction } from "./transaction";
