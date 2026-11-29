import "server-only";

// No auth yet: everyone is the seeded user "Timi" (see db/seeds/seed.sql).
const CURRENT_USER_ID = "00000000-0000-7000-8000-000000000001";

// Async on purpose, so callers don't change when this reads a session cookie.
export async function getCurrentUserId(): Promise<string> {
  return CURRENT_USER_ID;
}
