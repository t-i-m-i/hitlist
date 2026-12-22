"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUserId } from "@/lib/auth";
import { NotFoundError, ValidationError } from "@/lib/errors";
import type { Result } from "@/lib/result";
import { createTask, reorderTasks } from "./mutations";
import { createTaskSchema, reorderTasksSchema } from "./schemas";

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
  await new Promise((r) => setTimeout(r, 2000));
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
