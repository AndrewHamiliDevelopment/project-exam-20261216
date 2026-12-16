# TICKET-4 backend spec: today's chores

**Optional. Depends on:** TICKET-5.

## No backend change

`GET /api/tasks` already returns every open task with its `due_date`. With about 40 open tasks, the browser can filter them, and "today" is then the user's own date.

No new endpoint, query parameter, migration or test.

See [TICKET-4-frontend.md](TICKET-4-frontend.md).
