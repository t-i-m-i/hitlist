// import "server-only".
// WRITE side: INSERT / UPDATE / DELETE for users.
// e.g. createUser, updateUser, deactivateUser.
// Receives already-validated input. Multi-table writes go through withTransaction().
