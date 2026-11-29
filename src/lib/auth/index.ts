// import "server-only".
// Auth placeholder. Eventually: getCurrentUser() / requireUser() reading the session cookie.
// For now (no auth yet): export a hardcoded CURRENT_USER_ID (uuid of a seeded user)
// and a getCurrentUserId() that returns it. Swap the implementation later; callers don't change.
