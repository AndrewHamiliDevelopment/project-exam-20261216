# TICKET-1 backend spec: changing a repeating chore

**Optional. Depends on:** TICKET-5 and TICKET-2. Must keep TICKET-3 positions.

## Scope

Edit an open task. For a repeating task, choose this occurrence only or the whole series. "Whole series" means this occurrence and all later ones. Done tasks never change.

## Database (new migration)

| Column | Type and rule |
|---|---|
| `series_title` | text, nullable, same length CHECK as `title` |
| `series_due_date` | `date`, nullable |

They hold what the series says, apart from any one-off change. Both are internal.

- Set them on create for repeating tasks.
- The migration fills them from `title` and `due_date` for existing repeating tasks.

**This changes TICKET-2:** the next task takes its title from `series_title`, and its date is calculated from `series_due_date`.

## `PATCH /api/tasks/{id}`

Body: any of `title`, `due_date`, `recurrence`, plus `scope` (`this` or `series`). Only the fields sent are changed.

| Case | Result |
|---|---|
| Repeating task, `scope: "this"` | change `title` and `due_date` only; the series is unaffected |
| Repeating task, `scope: "series"` | change the task and the series values |
| Task that does not repeat | `scope` is not needed |

With `scope: "series"`:
- a new `due_date` also sets `series_due_date` and `month_day`;
- changing `recurrence` to `monthly` sets `month_day` from `series_due_date`;
- `recurrence: null` stops the series and clears the internal columns.

Adding a `recurrence` to a task that does not repeat fills the internal columns from the task.

Returns `200` with the task. Its `position` does not change.

| Error | Status |
|---|---|
| invalid field, nothing to change, repeating task without `scope`, or `recurrence` with `scope: "this"` | `400` |
| unknown or malformed id | `404` |
| task already done | `409` |

Field rules and the error format are those of [TICKET-5-backend.md](TICKET-5-backend.md). Run the edit under the same lock, so it cannot cross a completion.

## Tests

1. Change the title of this occurrence only: the next one has the old title.
2. Fix a title for the series: the next one has the new title.
3. Move a weekly task from Monday to Tuesday for the series: the next one is on a Tuesday.
4. The same move for this occurrence only: the next one is on a Monday.
