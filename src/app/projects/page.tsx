// Server Component. List of projects: calls projects/queries via features/projects, renders components.

import { listProjectsForUser, ProjectList } from "@/features/projects";
import { getCurrentUserId } from "@/lib/auth";

export default async function ProjectsPage() {
  const userId = await getCurrentUserId();
  const projects = await listProjectsForUser(userId);

  return (
    <main>
      <h1>Projects</h1>
      <ProjectList projects={projects} />
    </main>
  );
}
