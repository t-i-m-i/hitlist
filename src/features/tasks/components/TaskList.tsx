import type { ProjectWithTasks } from "../types";
import { AddTaskForm } from "./AddTaskForm";
import s from "./TaskList.module.css";

export function TaskList({ projects }: { projects: ProjectWithTasks[] }) {
  if (projects.length === 0) return <p>No projects yet.</p>;

  return (
    <>
      {projects.map((project) => (
        <section key={project.id}>
          <h2>{project.name}</h2>
          <AddTaskForm projectId={project.id} />
          {project.tasks.length === 0 ? (
            <p>No tasks.</p>
          ) : (
            <ul className={s.list}>
              {project.tasks.map((task) => (
                <li key={task.id} className={s.listItem} draggable>
                  {task.name} ({task.status.name})
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </>
  );
}
