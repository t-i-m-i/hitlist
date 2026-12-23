# TODO

1. taskStatusChange:

- the mutation updating the status;
- a non-member getting NotFoundError;
- an unknown or non-existent task id;
- the schema rejecting a bad status or a non-UUID id.

2. consider removing in_progress state - it is not used.