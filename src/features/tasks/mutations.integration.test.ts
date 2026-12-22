import { beforeEach, describe, expect, it } from "vitest";
import { query } from "@/lib/db";
import { NotFoundError, ValidationError } from "@/lib/errors";
import {
  addMember,
  createProject,
  createUser,
  resetData,
  uuid,
  createTask as insertTask,
} from "@/test/integration/factories";
import { createTask, reorderTasks } from "./mutations";

const ALICE = uuid(1);
const BOB = uuid(2);
const PROJECT = uuid(11);
const PROJECT2 = uuid(12);

describe("createTask", () => {
  beforeEach(async () => {
    await resetData();
    await createUser(ALICE, "Alice");
    await createUser(BOB, "Bob");
    await createProject(PROJECT, "Alpha");
    await createProject(PROJECT2, "Beta");
    await addMember(PROJECT, ALICE);
    await addMember(PROJECT2, ALICE);
  });

  it("creates a todo task in the project for a member", async () => {
    const { id } = await createTask(
      { name: "Write spec", projectId: PROJECT },
      ALICE,
    );

    const [task] = await query<{
      name: string;
      project_id: string;
      status: string;
    }>(
      `SELECT t.name, t.project_id, s.name AS status
         FROM tasks t JOIN statuses s ON s.id = t.status_id
        WHERE t.id = $1`,
      [id],
    );
    expect(task).toEqual({
      name: "Write spec",
      project_id: PROJECT,
      status: "todo",
    });
  });

  it("refuses a user who is not a member and writes nothing", async () => {
    await expect(
      createTask({ name: "Sneaky", projectId: PROJECT }, BOB),
    ).rejects.toBeInstanceOf(NotFoundError);

    expect(await query("SELECT id FROM tasks")).toHaveLength(0);
  });

  it("refuses an unknown project", async () => {
    await expect(
      createTask({ name: "Lost", projectId: uuid(99) }, ALICE),
    ).rejects.toBeInstanceOf(NotFoundError);
  });

  it("counts positions per project", async () => {
    // position 0
    await createTask({ name: "Write spec", projectId: PROJECT }, ALICE);
    // position 1
    await createTask({ name: "Write spec", projectId: PROJECT }, ALICE);
    // position 0 again (different project)
    const { id } = await createTask(
      { name: "Write spec", projectId: PROJECT2 },
      ALICE,
    );

    const [task] = await query<{
      name: string;
      position: number;
    }>(
      `SELECT name, position
         FROM tasks
        WHERE id = $1`,
      [id],
    );
    expect(task).toEqual({
      name: "Write spec",
      position: 0,
    });
  });
});

describe("reorderTasks", () => {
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

  const ORIGINAL_ORDER = [
    { id: uuid(21), position: 0 },
    { id: uuid(22), position: 1 },
    { id: uuid(23), position: 2 },
  ];

  beforeEach(async () => {
    await resetData();
    await createUser(ALICE, "Alice");
    await createUser(BOB, "Bob");
    await createProject(PROJECT, "Alpha");
    await createProject(PROJECT2, "Beta");
    await addMember(PROJECT, ALICE);
    await addMember(PROJECT2, ALICE);
    // create 3 tasks for each test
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
    // 1.reordered items
    const input = {
      projectId: PROJECT,
      ids: [uuid(23), uuid(21), uuid(22)],
    };
    // 2.reorderTasks from mutations
    await reorderTasks(input, ALICE);
    // 3.SELECT
    const rows = await getTasks(PROJECT);
    // 4.compare
    const expected = [
      { id: uuid(23), position: 0 },
      { id: uuid(21), position: 1 },
      { id: uuid(22), position: 2 },
    ];
    expect(rows).toEqual(expected);
  });

  it.each([
    {
      label: "a non-member",
      projectId: PROJECT, // Alices' project
      userId: BOB,
    },
    {
      label: "an unknown project",
      projectId: uuid(99), // non-existent project
      userId: ALICE,
    },
  ])("refuses $label and writes nothing", async ({ projectId, userId }) => {
    const input = {
      projectId,
      ids: [uuid(23), uuid(21), uuid(22)],
    };
    await expect(reorderTasks(input, userId)).rejects.toBeInstanceOf(
      NotFoundError,
    );
    // check if the order didn't change
    const rows = await getTasks(PROJECT);
    expect(rows).toEqual(ORIGINAL_ORDER);
  });
  it.each([
    {
      label: "a missing id",
      ids: [uuid(23), uuid(22)],
    },
    {
      label: "a foreign or unknown id",
      ids: [uuid(23), uuid(99), uuid(22)],
    },
    {
      label: "duplicate ids",
      ids: [uuid(23), uuid(23), uuid(22)],
    },
  ])(
    "refuses $label with ValidationError and writes nothing",
    async ({ ids }) => {
      const input = {
        projectId: PROJECT,
        ids,
      };
      await expect(reorderTasks(input, ALICE)).rejects.toBeInstanceOf(
        ValidationError,
      );
      // check if the order didn't change
      const rows = await getTasks(PROJECT);
      expect(rows).toEqual(ORIGINAL_ORDER);
    },
  );
});
