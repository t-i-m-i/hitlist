import "server-only";
import { query } from "@/lib/db";
import type { ProjectWithTasks } from "./types";

type Row = {
  project_id: string;
  project_name: string;
  task_id: string | null;
  task_name: string | null;
  task_created_at: Date | null;
  status_id: number | null;
  status_name: string | null;
};

// Projects the user is a member of, each with its tasks. LEFT JOIN keeps
// projects that have no tasks yet.
export async function getTasksGroupedByProject(
  userId: string,
): Promise<ProjectWithTasks[]> {
  const rows = await query<Row>(
    `SELECT p.id         AS project_id,
            p.name       AS project_name,
            t.id         AS task_id,
            t.name       AS task_name,
            t.created_at AS task_created_at,
            s.id         AS status_id,
            s.name       AS status_name
       FROM project_members pm
       JOIN projects p ON p.id = pm.project_id
       LEFT JOIN tasks t ON t.project_id = p.id
       LEFT JOIN statuses s ON s.id = t.status_id
      WHERE pm.user_id = $1
      ORDER BY p.name, p.id, t.created_at, t.id`,
    [userId],
  );

  const projects = new Map<string, ProjectWithTasks>();

  for (const row of rows) {
    let project = projects.get(row.project_id);
    if (!project) {
      project = { id: row.project_id, name: row.project_name, tasks: [] };
      projects.set(row.project_id, project);
    }
    if (row.task_id !== null) {
      project.tasks.push({
        id: row.task_id,
        name: row.task_name!,
        createdAt: row.task_created_at!,
        status: { id: row.status_id!, name: row.status_name! },
      });
    }
  }
  console.log("projects MAP", projects);

  return [...projects.values()];
}
