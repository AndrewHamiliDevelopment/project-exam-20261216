# TICKET-5 frontend spec

**Required. Depends on:** TICKET-5 backend. All other tickets depend on this page.

## Scope

One page: add a task, see the open tasks, mark a task done.

Not in this ticket: move up and down (TICKET-3), filters and editing.

## Stack

React 19 with Vite, plain `fetch`, plain CSS. No router, state library or UI kit.

## Files

```
frontend/
  Dockerfile
  .dockerignore       node_modules, dist
  vite.config.js      /api proxy, listen on 0.0.0.0:5173
  src/api.js          the three API calls and error handling
  src/App.jsx         form and list
```

Remove the Vite starter content and its unused images.

## API used

| Call | Use |
|---|---|
| `GET /api/tasks` | load the list |
| `POST /api/tasks` | add a task |
| `POST /api/tasks/{id}/complete` | mark done |

The full contract is in [TICKET-5-backend.md](TICKET-5-backend.md).

## Page

**Add form**
- Title: required, at most 200 characters.
- Due date: optional date input. Send `null` when empty.
- Repeats: none, daily, weekly, monthly. Send `null` for none.
- **Add** button.

**Open list**
- Shown in the order the API returns. Do not sort in the browser.
- Each row: title, due date, recurrence, **Done** button.
- "Overdue" label when `due_date` is before today. Use the local date, not `toISOString()`, which gives the UTC date.

## States

| State | Behaviour |
|---|---|
| First load | "Loading…" |
| No tasks | "No open tasks" |
| Load fails | error message with a **Retry** button, not an empty list |
| Saving | disable that button, so a double click sends one request |
| Add succeeds | clear the form, reload the list |
| Add fails | show the API's `error`, keep what was typed |
| Done succeeds | reload the list |
| Done returns `404` or `409` | show the message, reload the list |

If the response is not JSON or the network is down, show "Could not reach the server".

## Docker

- `web` service in `docker-compose.yml`: Vite dev server on port 5173.
- The proxy target comes from an environment variable: `http://api:8080` in Docker, `http://localhost:8080` otherwise.

## Check by hand

1. Add a task with a past date: it shows as overdue.
2. Add a task without a date.
3. Mark one done, then reload: it stays gone.
4. Stop the `api` service: an error message appears.

## Done when

All four checks pass at `http://localhost:5173`.
