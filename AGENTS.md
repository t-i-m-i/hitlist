<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Docs already checked (skip re-reading unless something new is added)

Checked 2026-12-24 against Next 16.4.6 docs (`01-app/02-guides/server-actions.md`, `data-security.md`, `api-reference/functions/revalidatePath.md`). `src/features/tasks/actions.ts` + `mutations.ts` conform; no changes needed.

Pattern to keep for every new action: `getCurrentUserId()` first, zod `safeParse`, ownership enforced in the SQL (`EXISTS ... project_members`), return `Result` (never raw rows), `revalidatePath("/tasks")` after success.

Re-read the docs only when adding: `redirect`, `cookies`, route handlers, `cacheComponents`/`updateTag`, or actions invoked from another route (then revalidate that path too).
