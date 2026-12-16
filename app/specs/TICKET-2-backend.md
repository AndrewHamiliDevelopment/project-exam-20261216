# TICKET-2 backend spec: repeating chores

**Required. Depends on:** TICKET-5 (table, completion transaction, lock).

## Scope

Completing a repeating task creates the next open occurrence. The task fields, errors and `404`/`409` rules stay as in [TICKET-5-backend.md](TICKET-5-backend.md).

## Database (new migration)

| Column | Type and rule |
|---|---|
| `month_day` | smallint, nullable, CHECK 1 to 31 |

It holds the original day of a monthly task, so a short month does not move later ones. It is internal and never returned by the API.

- Set on create when `recurrence` is `monthly` and there is a due date.
- The migration fills it for monthly tasks that already exist.

## Next due date

Calculated from the completed task's `due_date`, not from today.

| Recurrence | Next due date |
|---|---|
| `daily` | plus 1 day |
| `weekly` | plus 7 days |
| `monthly` | next month, on `month_day`, or that month's last day if it is shorter |

Examples for a task first due `2026-01-31`: `2026-02-28`, then `2026-03-31`, then `2026-04-30`.

- No due date: the next occurrence has no due date either.
- An overdue task can produce a next date that is also in the past. That is allowed.
- Calculate with UTC dates only, so time zones cannot shift the day.

## `POST /api/tasks/{id}/complete`

Returns `200` with `{"task": {...}, "next": {...}}`. `next` is `null` for a task that does not repeat.

In the same transaction and lock as TICKET-5:

1. Mark the task done and close the gap as in TICKET-5.
2. If it repeats, insert the next task with the same `title`, `recurrence` and `month_day`, the next due date, and `position` = number of open tasks, which puts it **at the bottom**.

The next occurrence is not due yet, so it must not take the finished task's place near the top and be done twice.

A second completion returns `409` and creates nothing.

## Tests

1. Daily and weekly give the right date, including across a year end.
2. Monthly: `2026-01-31` gives `2026-02-28`, then `2026-03-31`. In 2028 it gives `2028-02-29`.
3. Completing a task in the middle puts the next one at the bottom, with no gaps in the positions.
4. Two completions sent at once: one `200`, one `409`, one new task.
5. A task that does not repeat returns `next: null`.
