# TICKET-3 backend spec: saved order

**Required. Depends on:** TICKET-5 (`position` column, ordering rule, lock). Built after TICKET-2.

## Scope

Move a task to another place in the open list. Everyone sees the same order after a reload. No migration is needed.

## `PUT /api/tasks/{id}/position`

Body: `{"position": 0}`, the 0-based place in the open list.

Returns `200` with the moved task.

| Case | Status |
|---|---|
| `position` missing, not a whole number, below 0, or not below the number of open tasks | `400` |
| unknown or malformed id | `404` |
| task already done | `409` |

Errors use `{"error": "..."}`, as in [TICKET-5-backend.md](TICKET-5-backend.md).

## Move

In one transaction with the same `pg_advisory_xact_lock(1)` as create and complete:

1. Read the task's current position.
2. Moving up: add 1 to open tasks from the new position to just before the old one.
3. Moving down: subtract 1 from open tasks after the old position up to the new one.
4. Set the task to the new position.

Positions stay 0, 1, 2… with no gaps. Moving to the current position changes nothing and returns `200`.

## Tests

1. Move to the top, to the bottom and by one: `GET` returns the expected order.
2. Bad positions return `400` and change nothing.
3. Moving a done task returns `409`.
4. Several moves and creates at once leave no duplicate or missing positions.
5. Completing a repeating task after a move puts the next one at the bottom (TICKET-2) and keeps the order of the others.
