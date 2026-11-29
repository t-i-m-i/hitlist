import { runner } from "node-pg-migrate";
import { Client } from "pg";
import { getTestDatabaseUrl } from "./test-env";

// Runs once before all integration tests: create the test db if missing, apply migrations.
export default async function setup() {
  const url = getTestDatabaseUrl();
  const dbName = new URL(url).pathname.slice(1);

  const adminUrl = new URL(url);
  adminUrl.pathname = "/postgres";
  const admin = new Client({ connectionString: adminUrl.toString() });
  await admin.connect();
  try {
    const exists = await admin.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [dbName],
    );
    if (exists.rowCount === 0) {
      await admin.query(`CREATE DATABASE ${admin.escapeIdentifier(dbName)}`);
    }
  } finally {
    await admin.end();
  }

  await runner({
    databaseUrl: url,
    dir: "migrations",
    migrationsTable: "pgmigrations",
    direction: "up",
    log: () => {},
  });
}
