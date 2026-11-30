import { describe, expect, it } from "vitest";
import { createTaskSchema } from "./schemas";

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
