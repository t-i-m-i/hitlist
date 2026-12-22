import { z } from "zod";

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
