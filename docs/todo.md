# TODO

1. taskStatusChange:

- the mutation updating the status;
- a non-member getting NotFoundError;
- an unknown or non-existent task id;
- the schema rejecting a bad status or a non-UUID id.

2. consider removing in_progress state - it is not used.

3. add undo to delete later.

4. add tests to delete task
   deleting removes the row, a non-member gets NotFoundError, and an unknown id gets NotFoundError. Add one for deleting the same id twice.

[done] 5. check with Claude:
   Next.js: this version has breaking changes, so check node_modules/next/dist/docs/ for the current conventions on server actions and revalidation before writing the mutation.

- our implemented mutations here - alignment with next docs.

6. explore moving event handling to ul

7. add tests for edit task:

- a member can edit
- a non-member gets NotFoundError
- an unknown id gets NotFoundError
- a whitespace-only name is rejected (this catches point 1)
