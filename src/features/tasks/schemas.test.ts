import { describe, expect, it } from "vitest";
import { createTaskSchema, reorderTasksSchema } from "./schemas";

const projectId = "00000000-0000-7000-8000-000000000011";

describe("createTaskSchema", () => {
  it("trims the name", () => {
    const result = createTaskSchema.parse({ name: "  hi  ", projectId });
    expect(result.name).toBe("hi");
  });

  it("rejects an empty or whitespace-only name", () => {
    expect(createTaskSchema.safeParse({ name: "", projectId }).success).toBe(
      false,
    );
    expect(createTaskSchema.safeParse({ name: "   ", projectId }).success).toBe(
      false,
    );
  });

  it("rejects a name longer than 200 characters", () => {
    expect(
      createTaskSchema.safeParse({ name: "x".repeat(201), projectId }).success,
    ).toBe(false);
  });

  it("rejects a malformed project id", () => {
    expect(
      createTaskSchema.safeParse({ name: "ok", projectId: "nope" }).success,
    ).toBe(false);
  });
});

describe("reorderTasksSchema", () => {
  it("accepts a valid list and lowercases the ids", () => {
    const lower = [
      "0000000a-0000-7000-8000-00000000000b",
      "0000000a-0000-7000-8000-00000000000c",
      "0000000a-0000-7000-8000-00000000000d",
    ];
    const ids = lower.map((id) => id.toUpperCase());
    const parsed = reorderTasksSchema.parse({ projectId, ids });
    expect(parsed.ids).toStrictEqual(lower);
  });

  it.each([
    {
      label: "duplicate ids",
      ids: [
        "0000000a-0000-7000-8000-00000000000b",
        "0000000a-0000-7000-8000-00000000000b",
        "0000000a-0000-7000-8000-00000000000d",
      ],
    },
    {
      label: "an empty list",
      ids: [],
    },
    {
      label: "501 ids",
      ids: Array.from({ length: 501 }, () => crypto.randomUUID()),
    },
  ])("rejects $label", ({ ids }) => {
    expect(reorderTasksSchema.safeParse({ projectId, ids }).success).toBe(
      false,
    );
  });
});
