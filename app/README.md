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
