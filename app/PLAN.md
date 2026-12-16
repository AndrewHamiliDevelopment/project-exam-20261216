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
