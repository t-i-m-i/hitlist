import { beforeEach, describe, expect, it } from "vitest";
import { query } from "@/lib/db";
import { NotFoundError } from "@/lib/errors";
import {
  addMember,
  createProject,
  createUser,
  resetData,
  uuid,
} from "@/test/integration/factories";
import { createTask } from "./mutations";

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
