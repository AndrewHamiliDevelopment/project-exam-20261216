# TICKET-5 backend spec

**Required. Depends on:** nothing. All other tickets depend on it.

## Scope

Create a task, list open tasks, mark a task done. Data is kept in PostgreSQL and survives a restart.

Not in this ticket: repeating behaviour (TICKET-2), reordering (TICKET-3), filters and editing.

## Stack

Node 24 (CommonJS), Fastify 5, Prisma 7 with `@prisma/adapter-pg`, PostgreSQL 17.

Use the `prisma-client-js` generator. The newer `prisma-client` generator outputs TypeScript. Confirm this works before writing the endpoints.

## Files

```
docker-compose.yml        db and api (web is added by the frontend spec)
backend/
  Dockerfile              installs dev dependencies too (Prisma CLI)
  .dockerignore           node_modules, .env
  prisma.config.js        database URL
  prisma/schema.prisma
  prisma/migrations/
  src/server.js           listens on 0.0.0.0:8080
  src/app.js              routes, validation, errors (used by tests too)
  test/tasks.test.js
```

## Database: table `tasks`

| Column | Type and rule |
|---|---|
| `id` | serial primary key |
| `title` | text, not null, CHECK 1 to 200 characters after trimming |
| `due_date` | `date`, nullable |
| `recurrence` | text, nullable, CHECK in `daily`, `weekly`, `monthly` |
| `done` | boolean, not null, default `false` |
| `position` | integer, not null, CHECK `>= 0` |
| `created_at` | timestamptz, not null, default now |

- Index on `(position)` for open tasks only (`WHERE done = false`).
- Add the CHECK constraints and the partial index by hand to the migration SQL.

## Ordering rule

Open tasks have positions 0, 1, 2… with no gaps.

- Create and complete each run in one transaction that first takes `pg_advisory_xact_lock(1)`.
- Create: position = number of open tasks.
- Complete: set `done = true`, then subtract 1 from every open task below it.

## API

A task is `{"id", "title", "due_date", "recurrence", "done", "position"}`. `due_date` is a `YYYY-MM-DD` string or `null`.

### `POST /api/tasks`

Body: `{"title": "Water plants", "due_date": "2026-03-01", "recurrence": "weekly"}`

| Field | Rule |
|---|---|
| `title` | required string, trimmed, 1 to 200 characters |
| `due_date` | missing, `null`, or a real date as `YYYY-MM-DD` (past is allowed, `2026-02-30` is not) |
| `recurrence` | missing, `null`, `daily`, `weekly` or `monthly` |

Returns `201` with the task, or `400`.

### `GET /api/tasks`

Returns `200` with an array of open tasks ordered by `position`.

### `POST /api/tasks/{id}/complete`

Returns `200` with `{"task": {...}, "next": null}`.

- `404`: unknown or malformed id.
- `409`: already done.

`next` stays `null` until TICKET-2.

### Errors

Every error is `{"error": "short message"}`, including bad JSON. A server error returns `500` without internal details.

Validate by hand: Fastify's default schema validation turns `"title": 123` into `"123"`.

## Docker

- `db`: `postgres:17`, named volume, healthcheck with `pg_isready`.
- `api`: waits for a healthy `db`, runs `prisma migrate deploy`, then starts the server. Port 8080.
- The only password is a local development one in `docker-compose.yml`.

## Tests

Run with `docker compose exec api npm test`. Uses `node:test` and `app.inject` against a separate `tasks_test` database, never the real one.

1. Bad title, date or recurrence returns `400`.
2. A past due date is accepted and returned unchanged.
3. A completed task leaves the list; completing it again returns `409`.
4. Completing a middle task leaves positions with no gaps.
5. Creating several tasks at once gives each a different position.

## Done when

- A fresh clone starts with `docker compose up`.
- Tasks are still there after `docker compose restart`.
- All tests pass.
