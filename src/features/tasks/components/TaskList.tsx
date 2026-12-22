"use client";

import { startTransition, useOptimistic, useRef, useState } from "react";
import type { ProjectWithTasks } from "../types";
import { AddTaskForm } from "./AddTaskForm";
import s from "./TaskList.module.css";
import { reorderTasksAction } from "../actions";
import { moveTask } from "../ordering";

export function TaskList({ projects }: { projects: ProjectWithTasks[] }) {
  const taskRef = useRef<{ projectId: string; taskId: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [optimisticList, reorder] = useOptimistic(
    projects,
    (
      currentList,
      action: { projectId: string; draggedTaskId: string; targetId: string },
    ) =>
      currentList.map((project) =>
        project.id === action.projectId
          ? {
              ...project,
              tasks: moveTask(
                project.tasks,
                action.draggedTaskId,
                action.targetId,
              ),
            }
          : project,
      ),
  );

  const dragstartHandler = (
    e: React.DragEvent<HTMLLIElement>,
    projectId: string,
    taskId: string,
  ) => {
    taskRef.current = { projectId, taskId };
    // e.dataTransfer.setData("text/plain", taskId); // FF 159.0 doesn't need it. Left for reference.
    e.dataTransfer.effectAllowed = "move"; // for cursor
  };

  const dragoverHandler = (
    e: React.DragEvent<HTMLLIElement>,
    projectId: string,
  ) => {
    if (taskRef.current && taskRef.current.projectId === projectId) {
      e.preventDefault(); // default doesn't accept drops
    }
  };

  const dropHandler = (e: React.DragEvent<HTMLLIElement>, targetId: string) => {
    e.preventDefault(); // prevent browser from handling dropped data itself
    setErrorMessage(null);
    const dragged = taskRef.current;
    if (!dragged) return;
    const draggedTaskId = dragged.taskId;
    const projectId = dragged.projectId;

    if (draggedTaskId !== targetId) {
      const idx = optimisticList.findIndex((p) => p.id === projectId);
      if (idx === -1) return;
      const projectTasks = optimisticList[idx].tasks;
      const reorderedTasks = moveTask(projectTasks, draggedTaskId, targetId);
      const ids = reorderedTasks.map((t) => t.id);
      startTransition(async () => {
        reorder({ projectId, draggedTaskId, targetId });
        const result = await reorderTasksAction(projectId, ids);
        if (!result.ok) setErrorMessage(result.error);
      });
    }
  };

  const dragendHandler = () => {
    taskRef.current = null; // Clear the reference after drag ends
  };

  if (optimisticList.length === 0) return <p>No projects yet.</p>;

  return (
    <>
      {errorMessage && <p>{errorMessage}</p>}
      {optimisticList.map((project) => (
        <section key={project.id}>
          <h2>{project.name}</h2>
          <AddTaskForm projectId={project.id} />
          {project.tasks.length === 0 ? (
            <p>No tasks.</p>
          ) : (
            <ul className={s.list}>
              {project.tasks.map((task) => (
                <li
                  key={task.id}
                  className={s.listItem}
                  draggable
                  onDragStart={(e) => dragstartHandler(e, project.id, task.id)}
                  onDragOver={(e) => dragoverHandler(e, project.id)}
                  onDrop={(e) => dropHandler(e, task.id)}
                  onDragEnd={dragendHandler}
                >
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
