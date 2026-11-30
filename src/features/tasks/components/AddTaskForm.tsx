"use client";

import { useActionState } from "react";
import { addTask } from "../actions";

export function AddTaskForm({ projectId }: { projectId: string }) {
  const [state, formAction, pending] = useActionState(addTask, null);
  const nameErrors = state && !state.ok ? state.fieldErrors?.name : undefined;

  return (
    <form action={formAction}>
      <input type="hidden" name="projectId" value={projectId} />
      <input type="text" name="name" placeholder="New task" />
      <button type="submit" disabled={pending}>
        Add
      </button>
      {nameErrors?.map((message) => (
        <p key={message}>{message}</p>
      ))}
      {state && !state.ok && !state.fieldErrors && <p>{state.error}</p>}
    </form>
  );
}
