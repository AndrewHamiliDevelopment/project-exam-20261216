# NOTES

Fill this in as you go. Short bullet points are fine. Keep it true to your commits. Your ranking of the tickets and its changes go in `PLAN.md`, not here.

## Stack and why

-

## Assumptions (where a ticket left something open)

- TICKET-2: where the next occurrence goes in the list -> the bottom, so a task that was just done does not sit near the top and get done again.
- TICKET-2: what a repeating task with no due date does (it would come straight back when marked done) -> the add form requires a date for repeating tasks; the API still accepts `null`, as the contract requires.
- TICKET-3: "move up or down" is slow with about 40 chores -> there is also a **Top** button.

## How to run

- Start command: `docker compose up`
- API base URL: http://localhost:8080
- Front-end URL: http://localhost:5173
- Tests: `docker compose exec api npm test`

## What I asked the AI

- build the TICKET-5 API from `specs/TICKET-5-backend.md` -> committed; 8 tests and a curl check passed
- build the TICKET-5 front end from `specs/TICKET-5-frontend.md` -> committed; browser checks and a fresh clone passed

## What I rejected or corrected from the AI

- (what it gave) -> (what was wrong) -> (what I did instead)

## How I checked it works

- TICKET-5 API: 8 tests against `tasks_test`; curl check of create, restart, list, complete, repeat complete; database stopped (500 JSON) and started again (200)
- TICKET-5 page: scripted headless Edge run of the spec's four hand checks, double click on Add and Done, API stopped and Retry
- Fresh clone on spare ports: `docker compose up` started all three services; list and create worked through the front-end proxy

## Not done or known to be broken

-

## TICKET-6 (urgent)

- Received at:
- Where it went in my plan, and what I dropped:
- What I did:

## What I would do next

-
