"use client";

import { useRef, useState } from "react";
import type { ProjectWithTasks, Task } from "../types";
import { AddTaskForm } from "./AddTaskForm";
import s from "./TaskList.module.css";

function moveTask(tasks: Task[], draggedId: string, targetId: string) {
  const from = tasks.findIndex((t) => t.id === draggedId);
  const to = tasks.findIndex((t) => t.id === targetId);
  if (from === -1 || to === -1) return tasks;

  const result = [...tasks]; // copy instead mutating
  const [moved] = result.splice(from, 1); // remove dragged item from array, splice returns an array of removed items, so we destructure to get the first (and only) item
  result.splice(to, 0, moved); // add dragged item to the array in the new index
  return result;
}

export function TaskList({ projects }: { projects: ProjectWithTasks[] }) {
  const taskRef = useRef<{ projectId: string; taskId: string } | null>(null);
  const [currentList, setCurrentList] = useState<ProjectWithTasks[]>(projects);

  console.log("Current List:", currentList);

  const reorder = (
    projectId: string,
    draggedId: string,
    targetId: string,
  ) => {
    setCurrentList((prev) =>
      prev.map((project) => 
        project.id === projectId
          ? { ...project, tasks: moveTask(project.tasks, draggedId, targetId) }
          : project,
      ),  
    );
  };

  const dragstartHandler = (
    e: React.DragEvent<HTMLLIElement>,
    projectId: string,
    taskId: string,
  ) => {
    taskRef.current = { projectId, taskId };
    e.dataTransfer.setData("text/plain", taskId); // for FF, but I deleted and it worked still ;)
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

  const dropHandler = (e: React.DragEvent<HTMLLIElement>, taskId: string) => {
    e.preventDefault(); // prevent browser from handling dropped data itself
    const dragged = taskRef.current;
    if (!dragged) return;
    const draggedTaskId = dragged.taskId;

    if (draggedTaskId !== taskId) {
      // console.log(`Dropped task ${draggedTaskId} on task ${taskId}`);
      reorder(dragged.projectId, draggedTaskId, taskId);
    }
  };

  const dragendHandler = () => {
    taskRef.current = null; // Clear the reference after drag ends
  };

  if (currentList?.length === 0) return <p>No projects yet.</p>;

  return (
    <>
      {currentList?.map((project) => (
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
