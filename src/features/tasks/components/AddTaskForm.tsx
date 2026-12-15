"use client";

import { useActionState } from "react";
import { addTask } from "../actions";
import s from "./AddTaskForm.module.css";

export function AddTaskForm({ projectId }: { projectId: string }) {
  const [state, formAction, pending] = useActionState(addTask, null);
  const nameErrors = state && !state.ok ? state.fieldErrors?.name : undefined;

  return (
    <form action={formAction} className={s.container}>
      <input type="hidden" name="projectId" value={projectId} />
      <input
        type="text"
        name="name"
        placeholder="New task"
        className={s.input}
      />
      <button type="submit" disabled={pending} className={s.btn}>
        Add
      </button>
      {nameErrors?.map((message) => (
        <p key={message}>{message}</p>
      ))}
      {state && !state.ok && !state.fieldErrors && <p>{state.error}</p>}
    </form>
  );
}
