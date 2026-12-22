// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { ProjectWithTasks } from "../types";
import { TaskList } from "./TaskList";

// The form pulls in server actions and the db layer; not under test here.
vi.mock("./AddTaskForm", () => ({ AddTaskForm: () => null }));
vi.mock("../actions", () => ({ reorderTasksAction: () => null }));

afterEach(cleanup);

const project = (
  overrides: Partial<ProjectWithTasks> = {},
): ProjectWithTasks => ({
  id: "p1",
  name: "Alpha",
  tasks: [],
  ...overrides,
});

describe("TaskList", () => {
  it("shows a message when there are no projects", () => {
    render(<TaskList projects={[]} />);
    expect(screen.getByText("No projects yet.")).toBeTruthy();
  });

  it("shows a message for a project without tasks", () => {
    render(<TaskList projects={[project()]} />);
    expect(screen.getByText("Alpha")).toBeTruthy();
    expect(screen.getByText("No tasks.")).toBeTruthy();
  });

  it("renders tasks with their status", () => {
    render(
      <TaskList
        projects={[
          project({
            tasks: [
              {
                id: "t1",
                name: "Write spec",
                status: { id: 1, name: "todo" },
                createdAt: new Date(),
              },
            ],
          }),
        ]}
      />,
    );
    expect(screen.getByText(/Write spec/)).toBeTruthy();
    expect(screen.getByText(/todo/)).toBeTruthy();
  });
});
