import "server-only";
import type { PoolClient } from "pg";
import { toAppError } from "./errors";
import { pool } from "./index";

export async function withTransaction<T>(
  fn: (client: PoolClient) => Promise<T>,
): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw toAppError(err);
  } finally {
    client.release();
  }
}
