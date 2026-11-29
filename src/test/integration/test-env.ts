import { loadEnv } from "vite";

// Integration tests run against a separate database, never the dev one.
// TEST_DATABASE_URL wins; otherwise it's DATABASE_URL with "_test" appended to the db name.
export function getTestDatabaseUrl(): string {
  const env = { ...loadEnv("test", process.cwd(), ""), ...process.env };
  const explicit = env.TEST_DATABASE_URL;

  let url: URL;
  if (explicit) {
    url = new URL(explicit);
  } else if (env.DATABASE_URL) {
    url = new URL(env.DATABASE_URL);
    url.pathname += "_test";
  } else {
    throw new Error("Set DATABASE_URL (or TEST_DATABASE_URL) in .env");
  }

  if (!url.pathname.endsWith("_test")) {
    throw new Error(
      `Refusing to run integration tests on "${url.pathname.slice(1)}": database name must end with "_test"`,
    );
  }
  return url.toString();
}
