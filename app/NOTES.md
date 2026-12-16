# NOTES

Fill this in as you go. Short bullet points are fine. Keep it true to your commits. Your ranking of the tickets and its changes go in `PLAN.md`, not here.

## Stack and why

- I chose this stack because I'm used to it.
- Node 24 with Fastify 5. Input is validated by hand, because Fastify's default schema validation turns `"title": 123` into `"123"`.
- PostgreSQL 17 with Prisma 7: migrations are versioned and run when the API starts. The CHECK constraints and the partial index are hand-written SQL in the migration.
- React 19 with Vite, plain `fetch` and CSS: one page needs no router, state library or UI kit.
- Positions: create, complete and move each take the same advisory lock in a transaction, so simultaneous requests cannot duplicate a position or leave a gap.

## Assumptions (where a ticket left something open)

- TICKET-2: where the next occurrence goes in the list -> the bottom, so a task that was just done does not sit near the top and get done again.
- TICKET-2: what a repeating task with no due date does (it would come straight back when marked done) -> the add form requires a date for repeating tasks; the API still accepts `null`, as the contract requires.
- TICKET-3: "move up or down" is slow with about 40 chores -> there is also a **Top** button.
- TICKET-6: what "next working day" counts from -> the task's due date, like the other repeat options.
- TICKET-6: what a working day is -> Monday to Friday; public holidays are not considered.
- TICKET-6: what happens to the twelve existing `daily` chores -> they are not converted automatically, because not every daily chore is office cleaning; `README.md` has a command to switch chosen ids.

## How to run

- Start command: `docker compose up`
- API base URL: http://localhost:8080
- Front-end URL: http://localhost:5173
- Tests: `docker compose exec api npm test`

## What I asked the AI

- summarise the brief, help rank the tickets and write `PLAN.md` -> kept, required tickets first
- write specs per ticket, without code until I say so and without over-engineering -> kept after the corrections below
- review the tickets and specs as a product owner -> took three changes into the specs
- set up `.gitignore`, install the packages, write `task.http` for testing -> kept

- build the TICKET-5 API from `specs/TICKET-5-backend.md` -> committed; 8 tests and a curl check passed
- build the TICKET-5 front end from `specs/TICKET-5-frontend.md` -> committed; browser checks and a fresh clone passed
- build TICKET-2 (backend, then front end) from its specs -> committed; 13 tests, a `month_day` backfill check and the four hand checks passed
- build TICKET-3 (backend and front end) from its specs -> committed; 18 tests and browser checks passed
- add TICKET-6 to the plan and write its specs, for review before any code -> committed as written
- implement TICKET-6 from its specs -> committed; 22 tests and browser checks passed
- build TICKET-4 in the time left -> committed; browser check of the three filters passed

## What I rejected or corrected from the AI

- a single spec for TICKET-5 -> back end and front end were mixed -> I asked for separate specs
- specs with only **Up** and **Down** -> too slow with 40 chores (found in the product-owner review I asked for) -> added **Top**
- specs that left the next occurrence's place and a missing due date open (same review) -> a finished chore could be done twice or come straight back -> next one goes to the bottom, the form requires a date
- a README command quoted for bash only (TICKET-6 spec) -> it would fail in PowerShell -> the AI caught this and replaced it before the commit
- TICKET-6 edits scripted in Python (the AI's choice) -> Python is not installed, so no source file changed -> the AI noticed from the failing tests and redid the edits with Node
- the TICKET-4 browser check ran after the image build had failed (the AI's script did not check) -> it pressed **Done** on a real task in the old page -> the AI reported it, restored the task with SQL and reran the check on the new page
- route code with hand-written input checks (as the TICKET-5 spec said) -> I noticed it does not use Fastify's schema validation -> noted here; the code is unchanged

## How I checked it works

- TICKET-5 API: 8 tests against `tasks_test`; curl check of create, restart, list, complete, repeat complete; database stopped (500 JSON) and started again (200)
- TICKET-5 page: scripted headless Edge run of the spec's four hand checks, double click on Add and Done, API stopped and Retry
- Fresh clone on spare ports: `docker compose up` started all three services; list and create worked through the front-end proxy (done at TICKET-5)
- Fresh clone again after TICKET-6: all three services started on spare ports and a `weekdays` task was created through the proxy
- TICKET-4: the AI checked All, Due today and Overdue in headless Edge with tasks due yesterday, today, tomorrow and undated, and completed a daily task under Due today
- TICKET-2: 13 tests passed; `month_day` filled for an existing monthly task in a throwaway database; the AI ran the spec's four hand checks in headless Chrome against a scratch database
- TICKET-3: 18 tests passed; the AI ran the hand checks in headless Chrome against a scratch database. For the two-window check it confirmed the saved order from the server, not what the second window showed
- TICKET-6: 22 tests passed (the 3 `weekdays` tests failed before the code change); the AI ran the form hand checks in headless Edge and the README switch command against the running app, then deleted its test rows

## Not done or known to be broken

- TICKET-1 (edit one occurrence or the series): not built. A chore has to be completed and typed again to change it.
- No live updates: another person's changes appear after a reload or your next action.
- The `web` service runs the Vite dev server, not a production build.
- TICKET-6: existing `daily` chores stay `daily` until switched with the command in `README.md`.

## TICKET-6 (urgent)

- Received at: about 15:56
- Where it went in my plan, and what I dropped: after the three required tickets and ahead of TICKET-4; TICKET-4 dropped along with TICKET-1
- What I did: built it (`weekdays` in the API, database and form), tagged `ok-ticket-6`. The existing daily chores still have to be switched with the README command

## What I would do next

- TICKET-1: store the series title and due date apart from the single occurrence.
- Serve a production build of the front end.
