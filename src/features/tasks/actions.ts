"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUserId } from "@/lib/auth";
import { NotFoundError } from "@/lib/errors";
import type { Result } from "@/lib/result";
import { createTask } from "./mutations";
import { createTaskSchema } from "./schemas";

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
