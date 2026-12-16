# TICKET-3 frontend spec: saved order

**Required. Depends on:** TICKET-5 frontend and TICKET-3 backend.

## Scope

**Top**, **Up** and **Down** buttons on each row. No drag and drop.

## Behaviour

- **Top** sends `PUT /api/tasks/{id}/position` with `0`, **Up** with `position - 1`, **Down** with `position + 1`.
- Disable **Top** and **Up** on the first row and **Down** on the last.
- Disable all move buttons on every row while a move is saving.
- After the response, success or error, reload the list. On error also show the API's message.
- Never reorder only in the browser: the list always shows what the server saved.

Another user's changes appear after a reload or after your next action. There is no live update.

## Check by hand

1. Move a task up, reload: the order is the same.
2. Open a second browser window and reload: same order.
3. Stop the `api` service and move a task: an error appears and the order does not change.
4. Press **Top** on the last task: it moves to the first row and stays there after a reload.
