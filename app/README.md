# Team chores

One shared to-do list with repeating chores: Fastify and Prisma API, PostgreSQL, React front end.

## Start

You need Docker with Docker Compose. From a fresh clone:

```bash
docker compose up
```

This starts PostgreSQL, applies the migrations, then starts the API and the front end. The first run downloads images and packages. Ports 5432, 8080 and 5173 must be free.

| What | URL |
|---|---|
| Front end | http://localhost:5173 |
| API base URL | http://localhost:8080 (for example `GET /api/tasks`) |

## Switch existing daily chores to Monday to Friday

Chores added as `daily` stay daily. To switch some of them, find their ids at http://localhost:8080/api/tasks, then run this with those ids in place of `1, 2, 3`:

```bash
docker compose exec db psql -U tasks -d tasks -c "UPDATE tasks SET recurrence = 'weekdays' WHERE recurrence = 'daily' AND done = false AND id IN (1, 2, 3)"
```

## Tests

With the system running, in a second terminal:

```bash
docker compose exec api npm test
```

The tests use a separate `tasks_test` database and leave your tasks alone.

## After changing code

```bash
docker compose up --build
```

## Stop

`docker compose down` keeps the tasks. `docker compose down -v` deletes them.
