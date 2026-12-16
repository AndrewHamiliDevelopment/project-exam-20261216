# TICKET-6 frontend spec: Monday-to-Friday chores

**Urgent. Depends on:** TICKET-6 backend.

## Scope

One new option in the **Repeats** list of the add form: value `weekdays`, label "weekdays (Mon–Fri)".

Nothing else changes:
- the list already shows the recurrence;
- the "Next one due" message already shows the new date;
- the form already requires a due date for repeating tasks. A weekend date is allowed.

## Check by hand

1. Add a chore due on Friday `2026-12-18` that repeats on weekdays, press **Done**: the message says "Next one due 2026-12-21".
2. The new task shows `weekdays` and is at the bottom of the list.
