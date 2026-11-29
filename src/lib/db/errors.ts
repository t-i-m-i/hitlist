import "server-only";
import { ConflictError, ValidationError } from "@/lib/errors";

// https://www.postgresql.org/docs/current/errcodes-appendix.html
const UNIQUE_VIOLATION = "23505";
const FOREIGN_KEY_VIOLATION = "23503";
const NOT_NULL_VIOLATION = "23502";
const INVALID_TEXT_REPRESENTATION = "22P02"; // e.g. malformed uuid

function hasCode(err: unknown): err is { code: string } {
  return typeof err === "object" && err !== null && "code" in err;
}

// Translates raw pg errors into our own errors; unknown errors pass through.
export function toAppError(err: unknown): unknown {
  if (!hasCode(err)) return err;

  switch (err.code) {
    case UNIQUE_VIOLATION:
      return new ConflictError("Record already exists", { cause: err });
    case FOREIGN_KEY_VIOLATION:
      return new ValidationError("Referenced record does not exist", {
        cause: err,
      });
    case NOT_NULL_VIOLATION:
    case INVALID_TEXT_REPRESENTATION:
      return new ValidationError("Invalid value", { cause: err });
    default:
      return err;
  }
}
