// import "server-only".
// `withTransaction(async (client) => { ... })`: BEGIN / COMMIT / ROLLBACK around a callback,
// always releases the client. Used by mutations that touch more than one table.
