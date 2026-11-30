import { beforeEach, describe, expect, it, vi } from "vitest";
import { query } from "@/lib/db";
import {
  addMember,
  createProject,
  createUser,
  resetData,
  uuid,
} from "@/test/integration/factories";

const ALICE = uuid(1);
const PROJECT = uuid(11);

const revalidatePath = vi.fn();
vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/lib/auth", () => ({ getCurrentUserId: async () => ALICE }));

const { addTask } = await import("./actions");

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
