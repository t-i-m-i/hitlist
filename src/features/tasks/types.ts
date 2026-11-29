export type TaskStatus = {
  id: number;
  name: string;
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
