# PLAN

## Ranking (first to last)
1. TICKET-5 : required, and everything else depends on it (create, list, complete, saved in PostgreSQL). The first migration already includes recurrence and position.
2. TICKET-2 : required. About half of the chores repeat, and a forgotten one goes unnoticed until something runs out. It also changes how completing a task works, so I settle that early.
3. TICKET-3 : required. It matters every day, but a wrong order is at least visible. It builds on a stable create and complete flow.
4. TICKET-4 : optional. Cheap (filters on the due date) and saves every person a few minutes a day.
5. TICKET-1 : optional. Needs more data modelling (series and single occurrence) for only a few edits a month.

## If time runs out, I drop
- TICKET-1 : highest cost for the lowest impact; today it can be worked around by re-typing the chore. TICKET-4 is the next to go.

## Changes
- 22 min after the plan commit: added specs per ticket (`specs/`) and the checklist below. Ranking unchanged.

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
- [ ] Page: add form, open list, **Done**, "Overdue" label
- [ ] Loading, empty, error and saving states; starter content removed
- [ ] `web` service; `docker compose up` starts everything
- [ ] Hand checks pass; tasks survive a restart
- [ ] Commit and tag `ok-ticket-5`

### 2. TICKET-2 (required): repeating chores
Specs: [backend](specs/TICKET-2-backend.md), [frontend](specs/TICKET-2-frontend.md)
- [ ] Migration: `month_day`, filled for existing monthly tasks
- [ ] Next due date (daily, weekly, monthly, UTC only)
- [ ] Complete creates the next task at the bottom, returns `next`
- [ ] Backend tests 1-5 pass
- [ ] Form requires a due date for repeating tasks
- [ ] "Next one due" / "Added again" message
- [ ] Hand checks pass
- [ ] Commit and tag `ok-ticket-2`

### 3. TICKET-3 (required): saved order
Specs: [backend](specs/TICKET-3-backend.md), [frontend](specs/TICKET-3-frontend.md)
- [ ] `PUT /api/tasks/{id}/position` (lock, 400, 404, 409)
- [ ] Backend tests 1-5 pass
- [ ] **Top**, **Up**, **Down** buttons; list reloads after each move
- [ ] Hand checks pass
- [ ] Commit and tag `ok-ticket-3`

### 4. TICKET-4 (optional): today's chores
Specs: [backend](specs/TICKET-4-backend.md) (no change), [frontend](specs/TICKET-4-frontend.md)
- [ ] **All**, **Due today**, **Overdue** filters
- [ ] Move buttons hidden unless **All**
- [ ] Hand checks pass
- [ ] Commit and tag `ok-ticket-4`

### 5. TICKET-1 (optional): changing a repeating chore
Specs: [backend](specs/TICKET-1-backend.md), [frontend](specs/TICKET-1-frontend.md)
- [ ] Migration: `series_title`, `series_due_date`; next occurrence uses them
- [ ] `PATCH /api/tasks/{id}` with `scope`
- [ ] Backend tests 1-4 pass
- [ ] Inline edit form with the scope choice
- [ ] Hand checks pass
- [ ] Commit and tag `ok-ticket-1`

### TICKET-6 (urgent, arrives about minute 35)
- [ ] Paste into `TICKET-6.md` and commit
- [ ] Update ranking, drop line and Changes; commit within a few minutes

### Wrap-up (minute 55 to 60)
- [ ] `README.md`: start command, API and front-end URLs, tests
- [ ] `NOTES.md` filled in and matching the commits
- [ ] No `.env`, `node_modules` or build output committed
- [ ] Fresh clone starts with `docker compose up`
- [ ] `final:` commit, then `submission.bundle` created and verified
