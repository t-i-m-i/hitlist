import { z } from "zod";
import { STATUS_NAMES } from "./types";

const taskId = z.uuid();

export const createTaskSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(200, "Name is too long"),
  projectId: z.uuid("Invalid project"),
});
export type CreateTaskInput = z.infer<typeof createTaskSchema>;

export const reorderTasksSchema = z.object({
  projectId: z.uuid("Invalid project"),
  ids: z
    .array(z.uuid().transform((s) => s.toLowerCase()))
    .min(1)
    .max(500)
    .refine((arr) => new Set(arr).size === arr.length, {
      message: "IDs must be unique",
    }),
});
export type ReorderTasksInput = z.infer<typeof reorderTasksSchema>;

const statusNameSchema = z.enum(STATUS_NAMES);
export const setTaskStatusSchema = z.object({
  taskId,
  status: statusNameSchema,
});
export type SetTaskInput = z.infer<typeof setTaskStatusSchema>;

export const deleteTaskSchema = z.object({
  taskId,
});
export type DeleteTaskInput = z.infer<typeof deleteTaskSchema>;

export const editTaskSchema = z.object({
  taskId,
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(200, "Name is too long"),
});
export type EditTaskInput = z.infer<typeof editTaskSchema>;
