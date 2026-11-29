// import "server-only".
// Single place that reads and validates process.env (zod schema): DATABASE_URL, NODE_ENV, ...
// Fails fast at startup with a clear message when something is missing.
// The rest of the code imports config from here, never process.env directly.
