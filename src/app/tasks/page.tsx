import { getCurrentUserId } from "@/lib/auth";
import { getTasksGroupedByProject, TaskList } from "@/features/tasks";

export default async function TasksPage() {
  const userId = await getCurrentUserId();
  const projects = await getTasksGroupedByProject(userId);
  console.log("projects", JSON.stringify(projects, null, 2));
  return (
    <main>
      <h1>Tasks</h1>
      <TaskList projects={projects} />
    </main>
  );
}
