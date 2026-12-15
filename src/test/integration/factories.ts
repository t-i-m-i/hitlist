import { query } from "@/lib/db";

// Readable fixed uuids: uuid(1) -> 00000000-0000-7000-8000-000000000001
export const uuid = (n: number) =>
  `00000000-0000-7000-8000-${String(n).padStart(12, "0")}`;

// statuses are reference data from the migration, so they are left alone.
export async function resetData() {
  await query("TRUNCATE users, projects CASCADE");
}

export async function createUser(id: string, name: string) {
  await query("INSERT INTO users (id, name) VALUES ($1, $2)", [id, name]);
}

export async function createProject(id: string, name: string) {
  await query("INSERT INTO projects (id, name) VALUES ($1, $2)", [id, name]);
}

export async function addMember(projectId: string, userId: string) {
  await query(
    "INSERT INTO project_members (project_id, user_id) VALUES ($1, $2)",
    [projectId, userId],
  );
}

export async function createTask(task: {
  id: string;
  name: string;
  projectId: string;
  status: "todo" | "in_progress" | "done";
  createdAt: string;
  position?: number;
}) {
  await query(
    `INSERT INTO tasks (id, name, project_id, status_id, created_at, position)
     VALUES (
      $1, $2, $3, 
      (SELECT id FROM statuses WHERE name = $4), 
      $5, $6
    )`,
    [
      task.id,
      task.name,
      task.projectId,
      task.status,
      task.createdAt,
      task.position ?? 0,
    ],
  );
}
