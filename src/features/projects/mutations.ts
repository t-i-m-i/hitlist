// import "server-only".
// WRITE side: INSERT / UPDATE / DELETE for projects.
// e.g. createProject, renameProject, archiveProject.
// Receives already-validated input. Multi-table writes go through withTransaction().
