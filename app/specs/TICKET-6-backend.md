# TICKET-6 backend spec: Monday-to-Friday chores

**Urgent. Depends on:** TICKET-2 (next occurrence). Ticket text: [../TICKET-6.md](../TICKET-6.md).

## Scope

A new recurrence, `weekdays`. Completing such a task creates the next one on the next Monday-to-Friday day. Paths, fields, status codes, locking and positions do not change. `daily` keeps including weekends.

Not in this ticket: public holidays, editing a task's recurrence (TICKET-1).

## Database (new migration)

Replace `tasks_recurrence_check` so that it also allows `weekdays`. Written by hand in the migration SQL. `schema.prisma` does not change, and no rows are changed.

## API

`POST /api/tasks` accepts `"recurrence": "weekdays"`. The `400` message for a bad recurrence lists it.

A Saturday or Sunday `due_date` is accepted and returned unchanged, because the ticket describes completing such a task.

## Next due date

The first Monday-to-Friday day **after** the completed task's `due_date`, in UTC.

| Completed task is due | Next one is due |
|---|---|
| Monday to Thursday | the next day |
| Friday | Monday, 3 days later |
| Saturday | Monday, 2 days later |
| Sunday | Monday, 1 day later |

- As in TICKET-2, it counts from the due date, not from the day of completion, so an overdue task can produce a date in the past.
- No due date: the next one has no due date.
- `src/recurrence.js` needs its own branch: today any unknown value falls through to the monthly rule.

## Tests

1. `2026-12-16` (Wednesday) gives `2026-12-17`.
2. `2026-12-18` (Friday), `2026-12-19` (Saturday) and `2026-12-20` (Sunday) each give `2026-12-21`.
3. Across a year end: `2027-01-01` (Friday) gives `2027-01-04`.
4. The next task keeps `recurrence: "weekdays"` and goes to the bottom of the list.
5. `daily` due on a Friday still gives Saturday.

## The twelve existing daily chores

They are stored as `daily` and there is no way to edit or delete a task, so ticking one off would keep creating weekend copies. A migration cannot tell office chores from other daily chores, so it must not convert them all.

Proposal: a one-off command in `README.md`, run by hand with the ids of the twelve chores:

```bash
docker compose exec db psql -U tasks -d tasks -c "UPDATE tasks SET recurrence = 'weekdays' WHERE recurrence = 'daily' AND done = false AND id IN (1, 2, 3)"
```

A switched chore that is due on a weekend comes back on Monday once ticked off.
