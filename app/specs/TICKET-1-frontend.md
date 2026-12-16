# TICKET-1 frontend spec: changing a repeating chore

**Optional. Depends on:** TICKET-5 frontend, TICKET-2 and TICKET-1 backend.

## Scope

An **Edit** button on each row opens an inline form with title, due date and recurrence, plus **Save** and **Cancel**.

## Behaviour

- For a repeating task, the user picks **Only this one** or **This and all future ones**. Neither is preselected, and **Save** stays disabled until one is picked.
- With **Only this one**, recurrence cannot be changed.
- A task that does not repeat shows no choice and sends no `scope`.
- Send only the fields the user changed, so a one-off title is not copied to the series by accident.
- If nothing changed, **Save** closes the form without a request.
- Saving and errors work as in the TICKET-5 add form: disable **Save** while sending, keep the input on failure.
- On success, or on `404`/`409`, close the form and reload the list.

With a TICKET-4 filter on, an edited date can remove the task from the view. That is expected.

## Check by hand

1. Rename one occurrence only, then complete it: the old name returns.
2. Rename the series, then complete it: the new name returns.
3. Cancel an edit: nothing changes.
