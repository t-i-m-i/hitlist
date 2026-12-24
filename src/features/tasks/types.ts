export const STATUS_NAMES = ["todo", "in_progress", "done"] as const;
export type StatusName = (typeof STATUS_NAMES)[number];

export type TaskStatus = {
  id: number;
  name: StatusName;
};

export type Task = {
  id: string;
  name: string;
  status: TaskStatus;
  createdAt: Date;
};

// A project the user is a member of, with its tasks (possibly none).
export type ProjectWithTasks = {
  id: string;
  name: string;
  tasks: Task[];
};

export type OptimisticAction =
  | {
      type: "reorder";
      projectId: string;
      draggedTaskId: string;
      targetId: string;
    }
  | { type: "setStatus"; taskId: string; status: StatusName }
  | { type: "edit"; taskId: string; trimmedDraft: string }
  | { type: "delete"; taskId: string };
