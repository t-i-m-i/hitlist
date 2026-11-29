// Maps raw pg errors (by SQLSTATE code: unique_violation 23505, foreign_key_violation 23503, ...)
// to our own typed errors, so features never inspect pg error codes themselves.
