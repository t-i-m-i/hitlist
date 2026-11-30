import type { ProjectWithTasks } from "../types";
import { AddTaskForm } from "./AddTaskForm";

export function TaskList({ projects }: { projects: ProjectWithTasks[] }) {
  if (projects.length === 0) return <p>No projects yet.</p>;

  return (
    <>
      {projects.map((project) => (
        <section key={project.id}>
          <h2>{project.name}</h2>
          {project.tasks.length === 0 ? (
            <p>No tasks.</p>
          ) : (
            <ul>
              {project.tasks.map((task) => (
                <li key={task.id}>
                  {task.name} ({task.status.name})
                </li>
              ))}
            </ul>
          )}
          <AddTaskForm projectId={project.id} />
        </section>
      ))}
    </>
  );
}
