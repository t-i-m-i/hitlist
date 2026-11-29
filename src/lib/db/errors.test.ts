import { describe, expect, it } from "vitest";
import { ConflictError, ValidationError } from "@/lib/errors";
import { toAppError } from "./errors";

describe("toAppError", () => {
  it("maps unique_violation to ConflictError and keeps the cause", () => {
    const pgError = { code: "23505" };
    const result = toAppError(pgError);

    expect(result).toBeInstanceOf(ConflictError);
    expect((result as ConflictError).cause).toBe(pgError);
  });

  it.each(["23503", "23502", "22P02"])("maps %s to ValidationError", (code) => {
    expect(toAppError({ code })).toBeInstanceOf(ValidationError);
  });

  it("passes unknown pg codes through unchanged", () => {
    const err = { code: "42P01" };
    expect(toAppError(err)).toBe(err);
  });

  it("passes non-pg errors through unchanged", () => {
    const err = new Error("boom");
    expect(toAppError(err)).toBe(err);
    expect(toAppError("string")).toBe("string");
  });
});
