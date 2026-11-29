// import "server-only".
// Creates and exports ONE shared pg Pool (reuse across hot reloads in dev via globalThis).
// Reads DATABASE_URL from config.ts. Exports a thin `query<T>(text, params)` helper
// and re-exports the transaction helper. Nothing domain-specific lives here.
