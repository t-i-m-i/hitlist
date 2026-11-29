import { beforeEach, describe, expect, it } from "vitest";
import {
  addMember,
  createProject,
  createUser,
  resetData,
  uuid,
} from "@/test/integration/factories";
import { listProjectsForUser } from "./queries";

const ALICE = uuid(1);
const BOB = uuid(2);
const NOBODY = uuid(99);

describe("listProjectsForUser", () => {
  beforeEach(async () => {
    await resetData();
    await createUser(ALICE, "Alice");
    await createUser(BOB, "Bob");
  });

  it("returns only projects the user is a member of, ordered by name", async () => {
    await createProject(uuid(11), "Zeta");
    await createProject(uuid(12), "Alpha");
    await createProject(uuid(13), "Bobs only");
    await addMember(uuid(11), ALICE);
    await addMember(uuid(12), ALICE);
    await addMember(uuid(13), BOB);

    const projects = await listProjectsForUser(ALICE);

    expect(projects).toEqual([
      { id: uuid(12), name: "Alpha" },
      { id: uuid(11), name: "Zeta" },
    ]);
  });

  it("returns a shared project for each of its members", async () => {
    await createProject(uuid(11), "Shared");
    await addMember(uuid(11), ALICE);
    await addMember(uuid(11), BOB);

    expect(await listProjectsForUser(ALICE)).toHaveLength(1);
    expect(await listProjectsForUser(BOB)).toHaveLength(1);
  });

  it("returns an empty list for a user without projects", async () => {
    await createProject(uuid(11), "Alpha");
    await addMember(uuid(11), ALICE);

    expect(await listProjectsForUser(BOB)).toEqual([]);
    expect(await listProjectsForUser(NOBODY)).toEqual([]);
  });
});
