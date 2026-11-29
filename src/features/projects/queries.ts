// import "server-only".
// READ side: plain parameterised SQL ($1, $2...) for projects.
// e.g. listProjectsForUser(userId), getProjectById(id, userId), project task counts.
// Returns mapped domain types (camelCase), never raw rows. No auth/validation here, callers pass in what they are allowed to see.
