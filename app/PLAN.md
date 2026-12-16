# PLAN

## Ranking (first to last)
1. TICKET-5 : required, and everything else depends on it (create, list, complete, saved in PostgreSQL). The first migration already includes recurrence and position.
2. TICKET-2 : required. About half of the chores repeat, and a forgotten one goes unnoticed until something runs out. It also changes how completing a task works, so I settle that early.
3. TICKET-3 : required. It matters every day, but a wrong order is at least visible. It builds on a stable create and complete flow.
4. TICKET-6 : urgent. Twelve chores come back on weekends and the new cleaning schedule starts on Monday. Small change on top of TICKET-2.
5. TICKET-4 : optional. Cheap (filters on the due date) and saves every person a few minutes a day.
6. TICKET-1 : optional. Needs more data modelling (series and single occurrence) for only a few edits a month.

## If time runs out, I drop
- TICKET-1 : optional and not started. It costs the most for the least, and does not fit in the time left.

## Changes
- 22 min after the plan commit: added specs per ticket (`specs/`) and the checklist below. Ranking unchanged.
- 41 min after the plan commit: TICKET-6 arrived. It goes right after the required tickets and ahead of TICKET-4. TICKET-4 is now dropped together with TICKET-1.
- 48 min after the plan commit: TICKET-6 was finished with time left, so TICKET-4 (front end only) is back in and built. TICKET-1 stays dropped.

## Checklist

Tick a box only when it has been run and seen to work.

### 1. TICKET-5 (required): shared list
Specs: [backend](specs/TICKET-5-backend.md), [frontend](specs/TICKET-5-frontend.md)
- [x] `db` service in `docker-compose.yml`, healthy
- [x] Prisma schema and first migration (CHECKs, partial index), applied
- [x] `POST /api/tasks` with hand validation
- [x] `GET /api/tasks` in position order
- [x] `POST /api/tasks/{id}/complete` (lock, gap closed, 404, 409)
- [x] Errors are `{"error": "..."}`, including bad JSON and 500
- [x] `api` Dockerfile and service; migrations run on start
- [x] Backend tests 1-5 pass against `tasks_test`
- [x] Page: add form, open list, **Done**, "Overdue" label
- [x] Loading, empty, error and saving states; starter content removed
- [x] `web` service; `docker compose up` starts everything
- [x] Hand checks pass; tasks survive a restart
- [x] Commit and tag `ok-ticket-5`

### 2. TICKET-2 (required): repeating chores
Specs: [backend](specs/TICKET-2-backend.md), [frontend](specs/TICKET-2-frontend.md)
- [x] Migration: `month_day`, filled for existing monthly tasks
- [x] Next due date (daily, weekly, monthly, UTC only)
- [x] Complete creates the next task at the bottom, returns `next`
- [x] Backend tests 1-5 pass
- [x] Form requires a due date for repeating tasks
- [x] "Next one due" / "Added again" message
- [x] Hand checks pass
- [x] Commit and tag `ok-ticket-2`

### 3. TICKET-3 (required): saved order
Specs: [backend](specs/TICKET-3-backend.md), [frontend](specs/TICKET-3-frontend.md)
- [x] `PUT /api/tasks/{id}/position` (lock, 400, 404, 409)
- [x] Backend tests 1-5 pass
- [x] **Top**, **Up**, **Down** buttons; list reloads after each move
- [x] Hand checks pass
- [x] Commit and tag `ok-ticket-3`

### 4. TICKET-6 (urgent): Monday-to-Friday chores
Ticket: [TICKET-6.md](TICKET-6.md). Specs: [backend](specs/TICKET-6-backend.md), [frontend](specs/TICKET-6-frontend.md)
- [x] Commit the ticket, the specs and this plan
- [x] Migration: allow `weekdays`
- [x] Next due date skips Saturday and Sunday
- [x] Backend tests 1-5 pass
- [x] **weekdays** option in the form
- [x] README: command to switch the existing daily chores
- [x] Hand checks pass
- [x] Commit and tag `ok-ticket-6`

### 5. TICKET-4 (optional): today's chores
Specs: [backend](specs/TICKET-4-backend.md) (no change), [frontend](specs/TICKET-4-frontend.md)
- [x] **All**, **Due today**, **Overdue** filters
- [x] Move buttons hidden unless **All**
- [x] Hand checks pass
- [x] Commit and tag `ok-ticket-4`

### 6. TICKET-1 (optional, dropped): changing a repeating chore
Specs: [backend](specs/TICKET-1-backend.md), [frontend](specs/TICKET-1-frontend.md)
- [ ] Migration: `series_title`, `series_due_date`; next occurrence uses them
- [ ] `PATCH /api/tasks/{id}` with `scope`
- [ ] Backend tests 1-4 pass
- [ ] Inline edit form with the scope choice
- [ ] Hand checks pass
- [ ] Commit and tag `ok-ticket-1`

### Wrap-up (minute 55 to 60)
- [x] `README.md`: start command, API and front-end URLs, tests
- [x] `NOTES.md` filled in and matching the commits
- [x] No `.env`, `node_modules` or build output committed
- [x] Fresh clone starts with `docker compose up`
- [ ] `final:` commit, then `submission.bundle` created and verified
