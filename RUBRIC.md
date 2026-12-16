# How this exam is graded

We grade the system you deliver, how you planned and got there, and how well you explain it. Polish counts for little; working software, sound data handling, a reasoned plan and honest notes count for a lot.

## First: how far did the delivery get?

The delivery level is judged from a fresh clone of your repository at your last commit before time was up, started the way your README says. It weighs heavily on the result: the higher the level, the more the other areas can count.

| Level | What it means |
|---|---|
| L4 | A fresh clone starts with one command, the front end talks to the back end, and all three required tickets work end to end. |
| L3 | The whole stack starts and is wired together; some required tickets are missing or broken. |
| L2 | Back end and front end each work on their own but are not wired together. |
| L1 | Only one side (back end or front end) works. |
| L0 | Nothing runs. |

If you end below L3, we look at how close you were: your last working commit, whether the API works on its own, and how big the remaining gap is. A working back end that is only missing the last connection is very different from nothing working.

## Then: scored areas (100 points)

| Area | Points | What we look at |
|---|---|---|
| Delivery and integration | 15 | The required tickets work end to end; the README gets the system running from a fresh clone in under 5 minutes. |
| Correctness beyond the happy path | 20 | The system stays correct in the situations real users and real networks create, not only in a single click-through. |
| Data model and database | 10 | Keys, types, constraints and indexes that fit the rules of the tickets, in the database, applied by migrations. |
| Verification and tests | 10 | Tests or checks on the parts most likely to go wrong, runnable with one command. |
| Front end | 10 | It works against the real API, shows loading states and errors. Visual polish counts for little. |
| Docker and setup | 10 | One command starts the database, migrations, API and front end. No secrets in the repository. |
| Git hygiene | 5 | Small commits that each make sense, with known-good points at milestones. |
| Directing and checking AI | 10 | You give the assistant specific instructions, check what it produces, catch and fix its mistakes, understand every file, and your `NOTES.md` matches your commits. |
| Planning and prioritisation | 10 | Your `PLAN.md`: the ranking, your reasons, and how you kept it up to date. |

Optional tickets count only once all three required tickets work.

## The walkthrough

After the 60 minutes you start the system from a fresh clone, look at an automated check of the API with the interviewer, explain code the interviewer picks, and make one small live change. Work you cannot explain earns no credit, however well it runs.
