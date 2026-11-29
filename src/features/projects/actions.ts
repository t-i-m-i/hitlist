// "use server". Server Actions: the only entry point from forms/UI into mutations.
// Per action: 1) get current user  2) validate FormData with schemas.ts  3) check permissions
//             4) call mutations.ts   5) revalidatePath/revalidateTag  6) return a Result.
// e.g. createProject, renameProject, archiveProject (check ownership/membership).
