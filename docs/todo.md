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