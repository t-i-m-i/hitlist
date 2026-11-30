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
