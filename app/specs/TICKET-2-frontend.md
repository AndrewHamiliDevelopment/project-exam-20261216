# TICKET-2 frontend spec: repeating chores

**Required. Depends on:** TICKET-5 frontend and TICKET-2 backend.

## Scope

The add form and the recurrence label already exist from TICKET-5. This ticket makes the due date required for repeating tasks and shows what happens on **Done**.

## Add form

- When **Repeats** is not none, the due date is required. Without one, show "Pick a first due date" and send nothing. Otherwise the finished task would come straight back, as if **Done** had failed.
- This rule is in the form only. The API still accepts `null`, as the contract requires.

## Behaviour

- After **Done**, reload the list. The next occurrence appears at the bottom.
- If the response has `next` with a due date, show "Next one due YYYY-MM-DD".
- If `next` has no due date, show "Added again".
- If `next` is `null`, show nothing.
- Clear the message on the next action.

Dates come from the API. The browser does not calculate them.

## Check by hand

1. Complete a weekly task: it comes back at the bottom, due 7 days later.
2. Complete a monthly task due 31 January: it comes back on the last day of February.
3. Double-click **Done**: only one new task appears.
4. Choose a repeat without a due date and press **Add**: a message appears and no task is added.
