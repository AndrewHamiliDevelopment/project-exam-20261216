# Build brief: to-do list with recurring tasks

An office team of eight keeps its chores in one shared to-do list. Some chores come back every day, week or month. People arrange the list by hand so the most important chore is at the top.

Build a working MVP: back-end API, PostgreSQL, web front end, started together. One shared list; no login.

## Tickets

Five tickets from the team's tracker, written by the people who reported them. **Required** tickets must all work for full delivery; **optional** tickets count only once every required ticket works. The numbers are labels, not an order: you choose the order, and ranking the tickets is part of the exam (see "Your plan" in `README.md`). A sixth ticket arrives during the exam.

### TICKET-1 (optional): Changing a repeating chore

- **Reported by:** Lea, office admin.
- **What they see:** When the plant-watering day moved from Monday to Tuesday, I had to tick off the chore early and type it again. When I fixed a typo in a repeating chore, the next one came back with the typo.
- **What they need:** When editing a repeating task, choose: change only this occurrence, or the whole series.
- **Impact:** A few edits a month, each done today by re-typing the chore.

### TICKET-2 (required): Repeating chores have to be typed again

- **Reported by:** Lea, office admin.
- **What they see:** When I tick off "water the plants" it disappears, and next week nobody remembers it. The same happens to the daily coffee-machine clean and the monthly rent reminder.
- **What they need:** A task can repeat `daily`, `weekly` or `monthly`. When a repeating task is marked done, the next occurrence appears as a new open task with the next due date. Monthly means the same day next month; when that day does not exist, the last day of that month (a task due 31 January comes back on 28 or 29 February).
- **Impact:** About half of the team's chores repeat; a missed one is noticed only when something runs out.

### TICKET-3 (required): Everyone sees a different order

- **Reported by:** Marco, team lead.
- **What they see:** Every morning I put the urgent chores at the top. Other people see a different order, and after a reload my order is gone too.
- **What they need:** Move a task up or down (or drag it). The order is saved, and everyone sees the same order after a reload.
- **Impact:** The team works from the top of the list, so a wrong order means the wrong chores get done first.

### TICKET-4 (optional): Finding today's chores

- **Reported by:** Lea, office admin.
- **What they see:** With 40 open chores I scroll the whole list to find what is due today or already late.
- **What they need:** Filters: due today, overdue.
- **Impact:** A few minutes a day for each person.

### TICKET-5 (required): No shared list

- **Reported by:** Marco, team lead.
- **What they see:** Chores live on a whiteboard that gets wiped, and the ones added in the group chat get lost.
- **What they need:** Create a task with a title and an optional due date, see the open tasks, mark a task done. A due date may be in the past (the task is then overdue). Tasks are kept in PostgreSQL and survive a restart.
- **Impact:** Eight people, about 40 open chores at any time.

## API contract

Keep these paths, fields and status codes; add anything else you need. Dates are `YYYY-MM-DD` strings. Responses are JSON.

| Method and path | Body | Success |
|---|---|---|
| `POST /api/tasks` | `{"title": "Water plants", "due_date": "2026-03-01", "recurrence": "weekly"}` (`due_date` and `recurrence` may be `null`) | `201` with the task |
| `GET /api/tasks` | | `200` with the open tasks, in the saved order |
| `POST /api/tasks/{id}/complete` | | `200` with `{"task": {...}, "next": {...} or null}` |
| `PUT /api/tasks/{id}/position` | `{"position": 0}` (0-based place in the open list) | `200` |

A task is `{"id", "title", "due_date", "recurrence", "done", "position"}`. Invalid input gets a `4xx` with a short JSON error message.

## Front end

One page: the open list in its saved order, a form to add a task (title, due date, recurrence), a button to mark a task done, and a way to move a task up or down. Show a loading state and an error message when the API fails.

## Stack

Your choice within: a back end in JavaScript or TypeScript (Node) or Python, PostgreSQL, and any web front end. Not accepted for this exam: React Native, Expo, native mobile, C#.
