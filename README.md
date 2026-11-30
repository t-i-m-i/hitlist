# HitList

A **Next.js fullstack web app** for managing tasks.

Users belong to projects (many-to-many), projects contain tasks, tasks have a status.

## Architecture

- `src/app` for routes only: fetch through a feature, compose the page, no business logic.
- `src/features` for building blocks, one folder per domain (`users`, `projects`, `tasks`):
  - `queries.ts` reads, plain parameterised SQL, returns typed domain objects
  - `mutations.ts` writes, authorization is part of the SQL
  - `actions.ts` Server Actions, the only way from a form into a mutation: current user, validate, mutate, revalidate, return a `Result`
  - `schemas.ts` zod schemas for user input
  - `types.ts` domain types
  - `components/` UI that belongs to the feature
  - `index.ts` public API of the feature
- `src/components` for shared UI that knows nothing about a feature.
- `src/lib` for cross-cutting infrastructure:
  - `db/` shared `pg` pool, transaction helper, mapping of pg errors to app errors
  - `auth/` placeholder, returns a hardcoded user id until real auth exists
  - `config.ts` validated environment variables, `errors.ts` app errors, `result.ts` Server Action result type
- `src/test` for shared test infrastructure: integration setup, db factories, stubs.
- `migrations` for plain SQL migrations (`-- Up Migration` / `-- Down Migration`), run by node-pg-migrate.
- `db/seeds` for sample data (fixed uuids, safe to run repeatedly).

Server Components call queries directly, there is no JSON API. Code that touches the database imports `server-only`, so a client component can't pull it in by accident.

## Stack

- Next.js, App Router, React 19, Server Components, Server Actions.
- PostgreSQL 18 (needs `uuidv7()`), plain SQL with `pg`, no ORM. Migrations with node-pg-migrate.
- zod for input validation.
- TypeScript in strict mode, ESLint, Prettier, bun as the package manager and script runner.
- No CSS yet.

## Getting started

```sh
bun install
createdb hitlist
cp .env.example .env     # set DATABASE_URL
bun run migrate:up
bun run db:seed
bun run dev
```

Other scripts: `migrate:create <name>`, `migrate:down`, `lint`, `typecheck`, `format`.

## Tests

Vitest, two groups of tests:

- unit, files `*.test.ts(x)`
- integration, files `*.integration.test.ts`, run against a separate `<db name>_test` database

The integration database is created and migrated automatically before the run. It is never the dev database: the name must end with `_test`, set `TEST_DATABASE_URL` to override. Files share one database and run one at a time. Each test starts from clean data and builds what it needs with factory functions from `src/test/integration/factories.ts`.

```sh
bun run test                # everything
bun run test:unit
bun run test:integration
```
