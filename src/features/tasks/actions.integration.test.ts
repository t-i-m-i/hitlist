import { beforeEach, describe, expect, it, vi } from "vitest";
import { query } from "@/lib/db";
import {
  addMember,
  createProject,
  createUser,
  resetData,
  uuid,
  createTask as insertTask,
} from "@/test/integration/factories";

const ALICE = uuid(1);
const PROJECT = uuid(11);

const revalidatePath = vi.fn();
vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/lib/auth", () => ({ getCurrentUserId: async () => ALICE }));

const { addTask, reorderTasksAction } = await import("./actions");

function form(fields: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.set(key, value);
  return data;
}

describe("addTask", () => {
  beforeEach(async () => {
    revalidatePath.mockClear();
    await resetData();
    await createUser(ALICE, "Alice");
    await createProject(PROJECT, "Alpha");
    await addMember(PROJECT, ALICE);
  });

  it("creates the task and revalidates /tasks", async () => {
    const result = await addTask(
      null,
      form({ name: "  Write spec ", projectId: PROJECT }),
    );

    expect(result.ok).toBe(true);
    expect(revalidatePath).toHaveBeenCalledWith("/tasks");
    const tasks = await query<{ name: string }>("SELECT name FROM tasks");
    expect(tasks).toEqual([{ name: "Write spec" }]);
  });

  it("returns field errors for an empty name and writes nothing", async () => {
    const result = await addTask(
      null,
      form({ name: "   ", projectId: PROJECT }),
    );

    expect(result).toMatchObject({
      ok: false,
      fieldErrors: { name: ["Name is required"] },
    });
    expect(revalidatePath).not.toHaveBeenCalled();
    expect(await query("SELECT id FROM tasks")).toHaveLength(0);
  });

  it("returns an error for a project the user is not in", async () => {
    await createProject(uuid(12), "Not mine");

    const result = await addTask(
      null,
      form({ name: "x", projectId: uuid(12) }),
    );

    expect(result).toEqual({ ok: false, error: "Project not found" });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});

describe("reorderTasksAction", () => {
  async function getTasks(projectId: string) {
    return await query<{
      id: string;
      position: number;
    }>(
      `SELECT id, position
        FROM tasks
        WHERE project_id = $1
        ORDER BY position`,
      [projectId],
    );
  }

  beforeEach(async () => {
    revalidatePath.mockClear();
    await resetData();
    await createUser(ALICE, "Alice");
    await createProject(PROJECT, "Alpha");
    await addMember(PROJECT, ALICE);
    await insertTask({
      id: uuid(21),
      name: "Task 1",
      projectId: PROJECT,
      status: "in_progress",
      createdAt: "2026-01-01T10:00:00Z",
      position: 0,
    });
    await insertTask({
      id: uuid(22),
      name: "Task 2",
      projectId: PROJECT,
      status: "in_progress",
      createdAt: "2026-01-01T10:01:00Z",
      position: 1,
    });
    await insertTask({
      id: uuid(23),
      name: "Task 3",
      projectId: PROJECT,
      status: "in_progress",
      createdAt: "2026-01-01T10:02:00Z",
      position: 2,
    });
  });
  it("saves the given order", async () => {
    const result = await reorderTasksAction(PROJECT, [
      uuid(23),
      uuid(21),
      uuid(22),
    ]);
    expect(result.ok).toBe(true);
    expect(revalidatePath).toHaveBeenCalledWith("/tasks");
    const rows = await getTasks(PROJECT);
    const expected = [
      { id: uuid(23), position: 0 },
      { id: uuid(21), position: 1 },
      { id: uuid(22), position: 2 },
    ];
    expect(rows).toEqual(expected);
  });
  it("refuses an invalid input", async () => {
    const result = await reorderTasksAction(PROJECT, [
      uuid(23),
      uuid(23),
      uuid(22),
    ]);
    expect(result).toMatchObject({
      error: "Invalid input",
      ok: false,
      fieldErrors: { ids: ["IDs must be unique"] },
    });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
  it("returns an error for a project the user is not in", async () => {
    await createProject(uuid(12), "Not mine");
    const result = await reorderTasksAction(uuid(12), [
      uuid(23),
      uuid(21),
      uuid(22),
    ]);
    expect(result).toMatchObject({
      ok: false,
      error: "Project not found.",
    });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
  it("refuses if list is out of date and refreshes it", async () => {
    const result = await reorderTasksAction(PROJECT, [uuid(23), uuid(22)]);
    expect(result).toMatchObject({
      error: "The id list doesn't match.",
      ok: false,
    });
    expect(revalidatePath).toHaveBeenCalledWith("/tasks");
  });
});
