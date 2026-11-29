// import "server-only".
// READ side: plain parameterised SQL ($1, $2...) for projects.
// e.g. listProjectsForUser(userId), getProjectById(id, userId), project task counts.
// Returns mapped domain types (camelCase), never raw rows. No auth/validation here, callers pass in what they are allowed to see.

import "server-only";
import { query } from "@/lib/db";
import type { Project } from "./types";

export async function listProjectsForUser(userId: string): Promise<Project[]> {
  const rows = await query<Project>(
    `SELECT p.id,
            p.name
      FROM project_members pm
      JOIN projects p ON p.id = pm.project_id
      WHERE pm.user_id = $1
      ORDER BY p.name, p.id`,
    [userId],
  );

  return rows;
}
