import { beforeEach, describe, expect, it } from "vitest";
import { ValidationError } from "@/lib/errors";
import {
  addMember,
  createProject,
  createTask,
  createUser,
  resetData,
  uuid,
} from "@/test/integration/factories";
import { getTasksGroupedByProject } from "./queries";

const ALICE = uuid(1);
const BOB = uuid(2);

describe("getTasksGroupedByProject", () => {
  beforeEach(async () => {
    await resetData();
    await createUser(ALICE, "Alice");
    await createUser(BOB, "Bob");
  });

  it("groups tasks under their project, with status", async () => {
    await createProject(uuid(11), "Alpha");
    await addMember(uuid(11), ALICE);
    await createTask({
      id: uuid(21),
      name: "Write spec",
      projectId: uuid(11),
      status: "in_progress",
      createdAt: "2026-01-01T10:00:00Z",
    });

    const [project] = await getTasksGroupedByProject(ALICE);

    expect(project).toMatchObject({ id: uuid(11), name: "Alpha" });
    expect(project.tasks).toHaveLength(1);
    expect(project.tasks[0]).toMatchObject({
      id: uuid(21),
      name: "Write spec",
      status: { name: "in_progress" },
    });
    expect(project.tasks[0].createdAt).toEqual(
      new Date("2026-01-01T10:00:00Z"),
    );
  });

  it("orders tasks with equal position by creation time", async () => {
    await createProject(uuid(11), "Zeta");
    await createProject(uuid(12), "Alpha");
    await addMember(uuid(11), ALICE);
    await addMember(uuid(12), ALICE);
    await createTask({
      id: uuid(21),
      name: "second",
      projectId: uuid(12),
      status: "todo",
      createdAt: "2026-01-02T00:00:00Z",
    });
    await createTask({
      id: uuid(22),
      name: "first",
      projectId: uuid(12),
      status: "done",
      createdAt: "2026-01-01T00:00:00Z",
    });

    const projects = await getTasksGroupedByProject(ALICE);

    expect(projects.map((p) => p.name)).toEqual(["Alpha", "Zeta"]);
    expect(projects[0].tasks.map((t) => t.name)).toEqual(["first", "second"]);
  });

  it("keeps projects that have no tasks", async () => {
    await createProject(uuid(11), "Empty");
    await addMember(uuid(11), ALICE);

    expect(await getTasksGroupedByProject(ALICE)).toEqual([
      { id: uuid(11), name: "Empty", tasks: [] },
    ]);
  });

  it("does not leak projects or tasks of other users", async () => {
    await createProject(uuid(11), "Alices");
    await createProject(uuid(12), "Bobs");
    await addMember(uuid(11), ALICE);
    await addMember(uuid(12), BOB);
    await createTask({
      id: uuid(21),
      name: "secret",
      projectId: uuid(12),
      status: "todo",
      createdAt: "2026-01-01T00:00:00Z",
    });

    const projects = await getTasksGroupedByProject(ALICE);

    expect(projects.map((p) => p.name)).toEqual(["Alices"]);
    expect(projects[0].tasks).toEqual([]);
  });

  it("returns an empty list for a user without projects", async () => {
    expect(await getTasksGroupedByProject(uuid(99))).toEqual([]);
  });

  it("rejects a malformed user id with a ValidationError", async () => {
    await expect(getTasksGroupedByProject("not-a-uuid")).rejects.toBeInstanceOf(
      ValidationError,
    );
  });

  it("position wins over creation time for sorting", async () => {
    await createProject(uuid(11), "Zeta");
    await addMember(uuid(11), ALICE);
    await createTask({
      id: uuid(21),
      name: "created first",
      projectId: uuid(11),
      status: "todo",
      createdAt: "2026-01-01T00:00:00Z",
      position: 1,
    });
    await createTask({
      id: uuid(22),
      name: "created second",
      projectId: uuid(11),
      status: "done",
      createdAt: "2026-01-02T00:00:00Z",
      position: 0,
    });

    const projects = await getTasksGroupedByProject(ALICE);

    expect(projects[0].tasks.map((t) => t.name)).toEqual([
      "created second",
      "created first",
    ]);
  });
});
