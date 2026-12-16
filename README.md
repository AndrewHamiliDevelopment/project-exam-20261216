# Project exam: build a small working system in 60 minutes

You will build a small but complete system from scratch: a back-end API, a PostgreSQL database and a web front end, started together with one command, in a local git repository. The work comes as tickets, the way it would in a real sprint. We want to see how you deliver working software under time pressure: how you plan and rank the work, what you build first, how you check it, and how you handle an urgent ticket that arrives halfway.

## Before you start: your machine

You do this exam on your own computer. Before the 60 minutes start, check each item below on your screen with the interviewer and confirm it works:

| You need | Check it with |
|---|---|
| Docker with Docker Compose, able to download images | `docker compose version` and `docker run --rm hello-world` |
| Node.js or Python, whichever you will write the back end in | `node --version` or `python3 --version` (on Windows: `python --version`) |
| git | `git --version` |
| A web browser and the code editor you normally use | |

If something is missing or does not work, tell the interviewer before the start. Do not spend exam time installing tools.

How this exam runs on your own machine:

- It runs on your honour. The interviewer stays on a call with you, and you share your screen for the 60 minutes and the walkthrough after it.
- Your times are read from your commits and from the call. Leave your computer's clock on automatic time.
- At the end you send one file, `submission.bundle`, made from your repository (see "When time is up").

## What is in this folder

| Path | What it is |
|---|---|
| `BRIEF.md` | The system to build: a short context, five tickets (three required, two optional), the API contract and the front-end scope. |
| `RUBRIC.md` | How the exam is graded: the areas, their weights and the delivery levels. |
| `app/` | Your project. Build everything in here. It holds `NOTES.md`, which you fill in. You add `PLAN.md` yourself. |

## AI rule

You may use AI assistants. Use them the way you would at work: you are responsible for every line. We grade how well you direct the assistant, check what it gives you, and correct it, not how much it wrote. Record in `app/NOTES.md` what you asked, what you kept, and what you rejected or fixed. Do not paste any API key or token into the repository.

## Timing (60 minutes)

| Minute | What to do |
|---|---|
| 0 to 5 | Read `BRIEF.md`. Set up the repository, write `app/PLAN.md` (see "Your plan") and commit it by minute 5. |
| 5 to 35 | Work through the tickets in the order of your plan, each end to end. Get something running early and keep it running. |
| about 35 | The interviewer hands you **TICKET-6**, marked urgent, and tells you the time. Paste it into `app/TICKET-6.md` and commit it. Within a few minutes, update `PLAN.md` and commit it: where TICKET-6 goes, what you would now drop, and why. If you cannot finish TICKET-6, say in `NOTES.md` what you would do. |
| 35 to 55 | Follow your updated plan. Optional tickets count only once all required tickets work. |
| 55 to 60 | Fill in `NOTES.md`, check that the README is right, make the final commit. |

Stop at minute 60. Commits after that are not graded. Unfinished work still counts: commit what you have.

## Your plan (`app/PLAN.md`, scored)

The five tickets in `BRIEF.md` are numbered, not ordered. Ranking them is part of the exam. In the first five minutes, write `app/PLAN.md` and commit it; the commit time is its timestamp, so commit it as soon as it is written. Use this shape:

```markdown
# PLAN

## Ranking (first to last)
1. TICKET-? : why it goes here
2. TICKET-? : why
3. TICKET-? : why
4. TICKET-? : why
5. TICKET-? : why

## If time runs out, I drop
- TICKET-? : why

## Changes
- minute ??: what changed in the plan, and why
```

- Rank all five tickets and give a short reason for each place. Say what you would drop first if time runs out.
- When you change the order while working, add a line under "Changes" and commit it.
- When TICKET-6 arrives, update the ranking and the drop line, add a line under "Changes", and commit it within a few minutes.
- Do not rewrite earlier versions of the plan; we read its history.

If a ticket leaves something open, make a reasonable assumption, write it under "Assumptions" in `NOTES.md`, and carry on. You can also ask the interviewer.

## Set up the repository

```bash
cd exam/app                                 # the app folder inside the exam package you unpacked
git init -b main
git config user.name "Candidate"            # any name; only the interviewer sees this repository
git config user.email "candidate@example.invalid"
# write PLAN.md (see "Your plan"), then:
git add NOTES.md PLAN.md && git commit -m "plan: ticket ranking"
```

Do not push anywhere and do not add a remote. At the end you send the repository as one file (see "When time is up").

## What to deliver in `app/`

- **One command starts everything.** From a fresh clone, `docker compose up` starts PostgreSQL, applies your database migrations, and starts the API and the front end. No manual steps. Write the `docker-compose.yml` and any Dockerfiles yourself.
- **The API follows the contract in `BRIEF.md`** (paths, fields, status codes), and TICKET-6's API line once you build it. An automated check will call it.
- **`PLAN.md`** as described above, with its updates committed.
- **`README.md`** that gets someone from a fresh clone to a running system in under 5 minutes: the start command, the API base URL (for example `http://localhost:8080`), the front-end URL, and how to run your tests.
- **Database rules in the database** where they belong: keys, constraints and indexes, applied by migrations.
- **Tests for the risky parts**, runnable with one command. A few tests on what could really go wrong beat many on the obvious.
- **No secrets in the repository.** Do not commit a `.env` file or any real key or token. A local development password for the exam database in `docker-compose.yml` or `.env.example` is fine.

## Commit often

- **Commit at every point where something works**: "API creates and lists tasks", "front end shows the list", "migrations run on start". Small commits with messages that say what works now.
- **Mark known-good points**: when a ticket works end to end, tag it with the ticket number (`git tag ok-ticket-5`) or start the commit message with `ok:`. If something breaks later, we can see the last good state, and so can you.
- Do not squash, rebase or rewrite history. We read the history as it happened.
- Do not commit `node_modules`, virtual environments, build output or `.env` files.

## `NOTES.md` (required)

Fill in `app/NOTES.md` as you go, not only at the end. Short bullet points are fine. It must say:

- the assumptions you made where a ticket left something open;
- what you asked the AI (in a few words per request) and what you did with the answer;
- what you rejected or corrected, and why;
- how you checked that things work (tests, curl, a script, the browser);
- what is not done or known to be broken;
- what you did about TICKET-6;
- what you would do next with more time.

It should match your commits and your `PLAN.md`. An honest "not done" is worth more than a claim the code does not support.

## When time is up

Stop, commit what you have (even if broken) with a message starting `final:`. `PLAN.md` and `NOTES.md` must be in that commit or an earlier one. Then, with your screen shared, run these in your project folder (`exam/app`):

```bash
git status                                  # your work files must not be listed; commit them first (never node_modules or .env)
git log --oneline -1                        # read this commit id out to the interviewer
git bundle create submission.bundle --all
git bundle verify submission.bundle         # should end with "submission.bundle is okay"
```

**What to send:** one file, `submission.bundle`, from your `exam/app` folder, to the interviewer, the way they tell you on the call (for example by email or chat). It holds your whole repository and its history, including `PLAN.md` and `NOTES.md`. Send nothing else: no zip of the folder, no `node_modules`, no `.env`.

Keep your project folder as it is until the walkthrough is over. Then the walkthrough starts, with the interviewer:

- you start the system from a fresh clone of your bundle (`git clone submission.bundle ../fresh`), following your README;
- the interviewer runs an automated check against your API, and you look at the result together (you may be asked to run it on your machine, from a temporary folder outside your project);
- you explain parts of your code the interviewer picks, and the choices behind them;
- you show where you used AI, and what you changed or rejected;
- you make one small live change.
