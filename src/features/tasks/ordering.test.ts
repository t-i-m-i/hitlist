import { beforeEach, describe, expect, it } from "vitest";
import { moveTask } from "./ordering";
import { type Task } from "./types";

const createdAt = new Date(); // we need to create date once

const task = (id: string) => ({
  id,
  name: "Some task",
  status: { id: 1, name: "todo" as const },
  createdAt,
});

describe("moveTask", () => {
  let tasks: Task[];
  beforeEach(() => {
    tasks = [task("A"), task("B"), task("C"), task("D")];
  });

  it("moves a task D up onto B", () => {
    const result = moveTask(tasks, "D", "B");
    const expected = [task("A"), task("D"), task("B"), task("C")];
    expect(result).toStrictEqual(expected);
  });
  it("moves a task A down onto C", () => {
    const result = moveTask(tasks, "A", "C");
    const expected = [task("B"), task("C"), task("A"), task("D")];
    expect(result).toStrictEqual(expected);
  });
  it.each([
    {
      label: "unknown id",
      draggedId: "E",
      targetId: "B",
    },
    {
      label: "unknown target",
      draggedId: "B",
      targetId: "F",
    },
  ])(
    "doesn't move an $label, and returns the input unchanged",
    ({ draggedId, targetId }) => {
      const result = moveTask(tasks, draggedId, targetId);
      const expected = [task("A"), task("B"), task("C"), task("D")];
      expect(result).toStrictEqual(expected);
    },
  );
  it("does not change the array it is given", () => {
    const input = [task("A"), task("B"), task("C"), task("D")];
    const before = [...input];
    moveTask(input, "D", "B");
    expect(input).toStrictEqual(before);
  });
});
