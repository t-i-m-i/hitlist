import "server-only";
import { query, withTransaction } from "@/lib/db";
import { NotFoundError, ValidationError } from "@/lib/errors";
import type {
  CreateTaskInput,
  DeleteTaskInput,
  EditTaskInput,
  ReorderTasksInput,
  SetTaskInput,
} from "./schemas";

// Creates a task in "todo" state. The membership check is part of the INSERT,
// so there is no window between "is the user allowed" and "write".
// Not a member and no such project look the same on purpose.
export async function createTask(
  input: CreateTaskInput,
  userId: string,
): Promise<{ id: string }> {
  const rows = await query<{ id: string }>(
    /*sql*/ `INSERT INTO tasks (name, project_id, status_id, position)
     SELECT $1, pm.project_id, s.id,
      COALESCE((SELECT MAX(position) + 1 FROM tasks WHERE project_id = $2), 0)
       FROM project_members pm
       CROSS JOIN statuses s
      WHERE pm.project_id = $2
        AND pm.user_id = $3
        AND s.name = 'todo'
     RETURNING id`,
    [input.name, input.projectId, userId],
  );

  if (rows.length === 0) throw new NotFoundError("Project not found");
  return rows[0];
}

// Saves a new order for ALL tasks of one project: input.ids is the complete
// list of the project's task ids, first = top. Positions become 0, 1, 2, ...
// Check and write share one transaction, and the FOR UPDATE row locks keep the
// checked tasks from being changed or deleted until it commits.
export async function reorderTasks(
  input: ReorderTasksInput,
  userId: string,
): Promise<void> {
  await withTransaction(async (client) => {
    // Step 1: the project's current task ids, only if the user is a member.
    // ORDER BY makes concurrent reorders lock rows in the same order (no deadlock).
    const { rows: current } = await client.query<{ id: string }>(
      /*sql*/ `SELECT t.id
         FROM tasks t
         JOIN project_members pm ON pm.project_id = t.project_id
        WHERE t.project_id = $1
          AND pm.user_id = $2
        ORDER BY t.id
          FOR UPDATE OF t`,
      [input.projectId, userId],
    );

    // Not a member, no such project, and a project without tasks all look
    // the same: no rows. (An empty project can't be reordered anyway.)
    if (current.length === 0) throw new NotFoundError("Project not found");

    // Step 2: the incoming ids must be exactly the project's tasks. The schema
    // guarantees they are unique, so same size + every id known = same set.
    const known = new Set(current.map((row) => row.id));
    if (
      input.ids.length !== known.size ||
      !input.ids.every((id) => known.has(id)) ||
      new Set(input.ids).size !== input.ids.length // check duplicates in case reorderTasks was called directly (see mutations test)
    ) {
      throw new ValidationError("Task list is out of date");
    }

    // Step 3: write every position in one statement.
    // unnest(...) WITH ORDINALITY turns the array into rows (id, n), where n is
    // the 1-based place of the id in the array; that place is the new position.
    await client.query(
      /*sql*/ `UPDATE tasks t
          SET position = v.n - 1
         FROM unnest($2::uuid[]) WITH ORDINALITY AS v(id, n)
        WHERE t.id = v.id
          AND t.project_id = $1`,
      [input.projectId, input.ids],
    );
  });
}

export async function setTaskStatus(
  input: SetTaskInput,
  userId: string,
): Promise<{ id: string }> {
  const rows = await query<{ id: string }>(
    /*sql*/ `UPDATE tasks
      SET status_id = (SELECT s.id FROM statuses s WHERE s.name = $1)
      WHERE id = $2
        AND EXISTS (
          SELECT 1
          FROM project_members pm
          WHERE pm.project_id = tasks.project_id
          AND pm.user_id = $3
        )
      RETURNING id`,
    [input.status, input.taskId, userId],
  );

  if (rows.length === 0) throw new NotFoundError("Task not found");
  return rows[0];
}

export async function deleteTask(
  input: DeleteTaskInput,
  userId: string,
): Promise<{ id: string }> {
  const rows = await query<{ id: string }>(
    /*sql*/ `DELETE FROM tasks
      WHERE id = $1
        AND EXISTS (
          SELECT 1
          FROM project_members pm
          WHERE pm.project_id = tasks.project_id
          AND pm.user_id = $2
        )
      RETURNING id`,
    [input.taskId, userId],
  );

  if (rows.length === 0) throw new NotFoundError("Task not found");
  return rows[0];
}

export async function editTask(
  input: EditTaskInput,
  userId: string,
): Promise<{ id: string }> {
  const rows = await query<{ id: string }>(
    /*sql*/ `UPDATE tasks
      SET name = $2
      WHERE id = $1
      AND EXISTS (
          SELECT 1
          FROM project_members pm
          WHERE pm.project_id = tasks.project_id
          AND pm.user_id = $3
        )
    RETURNING id`,
    [input.taskId, input.name, userId],
  );

  if (rows.length === 0) throw new NotFoundError("Task not found");
  return rows[0];
}
