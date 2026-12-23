"use client";

import { clsx } from "clsx";
import { startTransition, useOptimistic, useRef, useState } from "react";
import type { OptimisticAction, ProjectWithTasks } from "../types";
import { AddTaskForm } from "./AddTaskForm";
import s from "./TaskList.module.css";
import {
  deleteTaskAction,
  reorderTasksAction,
  setTaskStatusAction,
} from "../actions";
import { moveTask } from "../ordering";

export function TaskList({ projects }: { projects: ProjectWithTasks[] }) {
  const taskRef = useRef<{ projectId: string; taskId: string } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // ui effects
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const [optimisticList, applyOptimistic] = useOptimistic(
    projects,
    (currentList, action: OptimisticAction) => {
      switch (action.type) {
        case "reorder":
          return currentList.map((project) =>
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
          );
        case "setStatus":
          return currentList.map((project) => ({
            ...project,
            tasks: project.tasks.map((task) =>
              task.id === action.taskId
                ? { ...task, status: { ...task.status, name: action.status } }
                : task,
            ),
          }));
        case "delete":
          return currentList.map((project) => ({
            ...project,
            tasks: project.tasks.filter((task) => task.id !== action.taskId),
          }));
      }
    },
  );

  const dragstartHandler = (
    e: React.DragEvent<HTMLLIElement>,
    projectId: string,
    taskId: string,
  ) => {
    taskRef.current = { projectId, taskId };
    // e.dataTransfer.setData("text/plain", taskId); // FF 159.0 doesn't need it. Left for reference.
    e.dataTransfer.effectAllowed = "move"; // for cursor
    // set dragging state for styling
    setTimeout(() => setDraggingId(taskId), 0); // delay to avoid fading the ghost too
  };

  const dragoverHandler = (
    e: React.DragEvent<HTMLLIElement>,
    projectId: string,
    taskId: string,
  ) => {
    if (taskRef.current?.projectId !== projectId) {
      setOverId(null); // dragging over another project: no drop target here
      return;
    }
    e.preventDefault(); // default doesn't accept drops
    setOverId(taskId);
  };

  const dropHandler = (e: React.DragEvent<HTMLLIElement>, targetId: string) => {
    e.preventDefault(); // prevent browser from handling dropped data itself
    setErrorMessage(null);
    setDraggingId(null);
    setOverId(null);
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
        applyOptimistic({
          type: "reorder",
          projectId,
          draggedTaskId,
          targetId,
        });
        const result = await reorderTasksAction(projectId, ids);
        if (!result.ok) setErrorMessage(result.error);
      });
    }
  };

  const dragendHandler = () => {
    taskRef.current = null; // Clear the reference after drag ends
    setDraggingId(null);
    setOverId(null);
  };

  const handleTaskStatusChange = (taskId: string, checked: boolean) => {
    setErrorMessage(null);
    const status = checked ? "done" : "todo";
    startTransition(async () => {
      applyOptimistic({
        type: "setStatus",
        taskId,
        status,
      });
      const result = await setTaskStatusAction(taskId, status);
      if (!result.ok) {
        setErrorMessage(`Failed to update task status: ${result.error}`);
      }
    });
  };

  const handleDeleteTask = (taskId: string) => {
    if (!confirm("Are you sure you want to delete this task?")) {
      return;
    }
    setErrorMessage(null);
    startTransition(async () => {
      applyOptimistic({
        type: "delete",
        taskId,
      });
      const result = await deleteTaskAction(taskId);
      if (!result.ok) {
        setErrorMessage(`Failed to delete task: ${result.error}`);
      }
    });
  };

  if (optimisticList.length === 0) return <p>No projects yet.</p>;

  return (
    <>
      {errorMessage && <p>{errorMessage}</p>}
      {optimisticList.map((project) => {
        // insertion line direction is derived from positions, not stored
        const draggedIdx = project.tasks.findIndex((t) => t.id === draggingId);
        return (
          <section key={project.id}>
            <h2>{project.name}</h2>
            <AddTaskForm projectId={project.id} />
            {project.tasks.length === 0 ? (
              <p>No tasks.</p>
            ) : (
              <ul className={s.list}>
                {project.tasks.map((task, i) => (
                  <li
                    key={task.id}
                    className={clsx(
                      s.listItem,
                      draggingId === task.id && s.dragging,
                      overId === task.id &&
                        draggedIdx !== -1 &&
                        i !== draggedIdx &&
                        (i > draggedIdx ? s.movingDown : s.movingUp),
                    )}
                    draggable
                    onDragStart={(e) =>
                      dragstartHandler(e, project.id, task.id)
                    }
                    onDragOver={(e) => dragoverHandler(e, project.id, task.id)}
                    onDrop={(e) => dropHandler(e, task.id)}
                    onDragEnd={dragendHandler}
                  >
                    <span className={s.content}>
                      <input
                        type="checkbox"
                        checked={task.status.name === "done"}
                        onChange={(e) =>
                          handleTaskStatusChange(task.id, e.target.checked)
                        }
                      />
                      <span className={s.taskName}>{task.name}</span>
                      <button
                        type="button"
                        aria-label={`Delete task ${task.name}`}
                        onClick={() => handleDeleteTask(task.id)}
                        className={s.deleteBtn}
                      >
                        Delete
                      </button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </>
  );
}
