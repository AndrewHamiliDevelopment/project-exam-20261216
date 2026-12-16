# TICKET-4 frontend spec: today's chores

**Optional. Depends on:** TICKET-5 frontend (list, "Overdue" label). Affects the TICKET-3 buttons.

## Scope

Three filter buttons above the list: **All** (default), **Due today**, **Overdue**.

## Behaviour

| Filter | Shows |
|---|---|
| All | every open task |
| Due today | `due_date` equals today |
| Overdue | `due_date` before today |

- "Today" is the local date, from the same function as the "Overdue" label.
- Tasks without a due date show only under **All**.
- The saved order is kept.
- Hide **Top**, **Up** and **Down** unless **All** is selected, because `position` counts the whole list.
- An empty result says "Nothing due today" or "Nothing overdue".
- The selected filter stays after **Done** or adding a task. It resets on page reload.

## Check by hand

1. With tasks due yesterday, today, tomorrow and with no date, each filter shows the right ones.
2. Complete a daily task under **Due today**: the next one is not listed, because it is due tomorrow.
