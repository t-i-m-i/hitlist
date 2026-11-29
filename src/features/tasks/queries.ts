// import "server-only".
// READ side: plain parameterised SQL ($1, $2...) for tasks.
// e.g. getTasksGroupedByProject(userId), getTaskById, listTasksByProject.
// Returns mapped domain types (camelCase), never raw rows. No auth/validation here, callers pass in what they are allowed to see.
