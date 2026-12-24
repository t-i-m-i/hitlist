"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUserId } from "@/lib/auth";
import { NotFoundError, ValidationError } from "@/lib/errors";
import type { Result } from "@/lib/result";
import {
  createTask,
  deleteTask,
  editTask,
  reorderTasks,
  setTaskStatus,
} from "./mutations";
import {
  createTaskSchema,
  deleteTaskSchema,
  editTaskSchema,
  reorderTasksSchema,
  setTaskStatusSchema,
} from "./schemas";
import type { StatusName } from "./types";

export async function addTask(
  _prevState: Result | null,
  formData: FormData,
): Promise<Result> {
  const userId = await getCurrentUserId();

  const parsed = createTaskSchema.safeParse({
    name: formData.get("name"),
    projectId: formData.get("projectId"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: "Invalid input",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    await createTask(parsed.data, userId);
  } catch (err) {
    if (err instanceof NotFoundError) {
      return { ok: false, error: "Project not found" };
    }
    throw err;
  }

  revalidatePath("/tasks");
  return { ok: true, data: undefined };
}

export async function reorderTasksAction(
  projectId: string,
  ids: string[],
): Promise<Result> {
  const userId = await getCurrentUserId();

  const parsed = reorderTasksSchema.safeParse({
    projectId,
    ids,
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: "Invalid input",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    await reorderTasks(parsed.data, userId);
  } catch (err) {
    if (err instanceof NotFoundError) {
      return {
        ok: false,
        error: "Project not found.",
      };
    }
    if (err instanceof ValidationError) {
      // client's list is out of date - refresh
      revalidatePath("/tasks");
      return { ok: false, error: "The id list doesn't match." };
    }
    throw err;
  }

  revalidatePath("/tasks");
  return { ok: true, data: undefined };
}

export async function setTaskStatusAction(
  taskId: string,
  status: StatusName,
): Promise<Result> {
  const userId = await getCurrentUserId();

  const parsed = setTaskStatusSchema.safeParse({ taskId, status });
  if (!parsed.success) {
    return {
      ok: false,
      error: "Invalid input",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    await setTaskStatus(parsed.data, userId);
  } catch (err) {
    if (err instanceof NotFoundError) {
      return {
        ok: false,
        error: "Task not found.",
      };
    }
    throw err;
  }
  revalidatePath("/tasks");
  return { ok: true, data: undefined };
}

export async function deleteTaskAction(taskId: string): Promise<Result> {
  const userId = await getCurrentUserId();

  const parsed = deleteTaskSchema.safeParse({ taskId });
  if (!parsed.success) {
    return {
      ok: false,
      error: "Invalid input",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    await deleteTask(parsed.data, userId);
  } catch (err) {
    if (err instanceof NotFoundError) {
      revalidatePath("/tasks"); // guard deleting task in another tab
      return {
        ok: false,
        error: "Task not found.",
      };
    }
    throw err;
  }
  revalidatePath("/tasks");
  return { ok: true, data: undefined };
}

export async function editTaskAction(
  taskId: string,
  name: string,
): Promise<Result> {
  const userId = await getCurrentUserId();
  const parsed = editTaskSchema.safeParse({ taskId, name });
  if (!parsed.success) {
    return {
      ok: false,
      error: "Invalid input",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }
  try {
    await editTask(parsed.data, userId);
  } catch (err) {
    if (err instanceof NotFoundError) {
      return {
        ok: false,
        error: "Task not found.",
      };
    }
    throw err;
  }
  revalidatePath("/tasks");
  return { ok: true, data: undefined };
}
