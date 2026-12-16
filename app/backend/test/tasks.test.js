const { after, before, beforeEach, test } = require('node:test');
const assert = require('node:assert/strict');
const { execSync } = require('node:child_process');
const path = require('node:path');
const { buildApp } = require('../src/app');
const { createPrisma } = require('../src/db');

try {
  process.loadEnvFile();
} catch (err) {
  if (err.code !== 'ENOENT') throw err;
}

// Always a separate database: the tests delete every row.
const url = new URL(process.env.DATABASE_URL);
url.pathname = '/tasks_test';
const testUrl = url.toString();

let prisma;
let app;

before(async () => {
  // Creates tasks_test if it is missing and applies the migrations.
  execSync('npx prisma migrate deploy', {
    cwd: path.join(__dirname, '..'),
    env: { ...process.env, DATABASE_URL: testUrl },
    stdio: 'pipe',
  });
  prisma = createPrisma(testUrl);
  app = buildApp({ prisma });
});

beforeEach(async () => {
  await prisma.$executeRaw`TRUNCATE tasks RESTART IDENTITY`;
});

after(async () => {
  await app.close();
  await prisma.$disconnect();
});

const create = (payload) => app.inject({ method: 'POST', url: '/api/tasks', payload });
const complete = (id) => app.inject({ method: 'POST', url: `/api/tasks/${id}/complete` });
const list = async () => (await app.inject({ method: 'GET', url: '/api/tasks' })).json();

test('bad input returns 400 with an error message and saves nothing', async () => {
  const bad = [
    {},
    { title: '   ' },
    { title: 123 },
    { title: 'x'.repeat(201) },
    { title: 'a\u0000b' },
    { title: 'A', due_date: '2026-02-30' },
    { title: 'A', due_date: '01-03-2026' },
    { title: 'A', due_date: '0000-01-01' },
    { title: 'A', recurrence: 'yearly' },
  ];
  for (const payload of bad) {
    const res = await create(payload);
    assert.equal(res.statusCode, 400, JSON.stringify(payload));
    assert.equal(typeof res.json().error, 'string');
  }

  const badJson = await app.inject({
    method: 'POST',
    url: '/api/tasks',
    headers: { 'content-type': 'application/json' },
    payload: '{"title":',
  });
  assert.equal(badJson.statusCode, 400);
  assert.deepEqual(Object.keys(badJson.json()), ['error']);
  assert.deepEqual(await list(), []);
});

test('a past due date is accepted and returned unchanged', async () => {
  const res = await create({ title: '  Old chore  ', due_date: '2020-01-31', recurrence: null });
  assert.equal(res.statusCode, 201);
  assert.deepEqual(res.json(), {
    id: 1,
    title: 'Old chore',
    due_date: '2020-01-31',
    recurrence: null,
    done: false,
    position: 0,
  });
});

test('a completed task leaves the list and cannot be completed twice', async () => {
  const { id } = (await create({ title: 'A' })).json();

  const first = await complete(id);
  assert.equal(first.statusCode, 200);
  assert.equal(first.json().task.done, true);
  assert.equal(first.json().next, null);
  assert.deepEqual(await list(), []);
  assert.equal((await complete(id)).statusCode, 409);
});

test('unknown and malformed ids return 404', async () => {
  for (const id of ['999', 'abc', '-1', '1.5', '99999999999']) {
    const res = await complete(id);
    assert.equal(res.statusCode, 404, id);
    assert.equal(typeof res.json().error, 'string');
  }
});

test('complete accepts an empty body sent as JSON', async () => {
  const { id } = (await create({ title: 'A' })).json();
  const res = await app.inject({
    method: 'POST',
    url: `/api/tasks/${id}/complete`,
    headers: { 'content-type': 'application/json' },
  });
  assert.equal(res.statusCode, 200);
});

test('completing a middle task leaves no gap in the positions', async () => {
  const ids = [];
  for (const title of ['A', 'B', 'C']) ids.push((await create({ title })).json().id);

  await complete(ids[1]);
  const open = await list();
  assert.deepEqual(open.map((t) => [t.title, t.position]), [['A', 0], ['C', 1]]);
});

test('tasks created at the same time get different positions', async () => {
  const responses = await Promise.all(Array.from({ length: 10 }, (_, i) => create({ title: `T${i}` })));
  assert.ok(responses.every((r) => r.statusCode === 201));
  assert.deepEqual((await list()).map((t) => t.position), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
});

test('two completions sent at once: one 200 and one 409', async () => {
  const { id } = (await create({ title: 'A' })).json();
  await create({ title: 'B' });

  const responses = await Promise.all([complete(id), complete(id)]);
  assert.deepEqual(responses.map((r) => r.statusCode).sort(), [200, 409]);
  assert.deepEqual((await list()).map((t) => t.position), [0]);
});

// Completes a task and returns the next occurrence.
const nextOf = async (id) => (await complete(id)).json().next;

test('daily and weekly tasks come back on the right date, across a year end', async () => {
  const daily = (await create({ title: 'Coffee', due_date: '2026-12-31', recurrence: 'daily' })).json();
  const weekly = (await create({ title: 'Plants', due_date: '2026-12-28', recurrence: 'weekly' })).json();

  assert.equal((await nextOf(daily.id)).due_date, '2027-01-01');
  assert.equal((await nextOf(weekly.id)).due_date, '2027-01-04');
});

test('a monthly task keeps its day after a short month', async () => {
  let task = (await create({ title: 'Rent', due_date: '2026-01-31', recurrence: 'monthly' })).json();
  const dates = [];
  for (let i = 0; i < 3; i += 1) {
    task = await nextOf(task.id);
    dates.push(task.due_date);
  }
  assert.deepEqual(dates, ['2026-02-28', '2026-03-31', '2026-04-30']);

  const leap = (await create({ title: 'Leap', due_date: '2028-01-31', recurrence: 'monthly' })).json();
  assert.equal((await nextOf(leap.id)).due_date, '2028-02-29');
});

test('the next occurrence goes to the bottom of the list with no gaps', async () => {
  await create({ title: 'A' });
  const b = (await create({ title: 'B', recurrence: 'weekly' })).json();
  await create({ title: 'C' });

  const res = await complete(b.id);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.json().next, {
    id: 4,
    title: 'B',
    due_date: null,
    recurrence: 'weekly',
    done: false,
    position: 2,
  });
  assert.deepEqual((await list()).map((t) => [t.title, t.position]), [['A', 0], ['C', 1], ['B', 2]]);
});

test('two completions of a repeating task create only one next task', async () => {
  const { id } = (await create({ title: 'A', due_date: '2026-03-01', recurrence: 'daily' })).json();

  const responses = await Promise.all([complete(id), complete(id)]);
  assert.deepEqual(responses.map((r) => r.statusCode).sort(), [200, 409]);
  assert.equal((await list()).length, 1);
});

test('a task that does not repeat returns next: null', async () => {
  const { id } = (await create({ title: 'Once', due_date: '2026-03-01' })).json();
  assert.equal(await nextOf(id), null);
  assert.deepEqual(await list(), []);
});

const move = (id, position) => app.inject({ method: 'PUT', url: `/api/tasks/${id}/position`, payload: { position } });
const titles = async () => (await list()).map((t) => t.title).join('');
const createAll = async (names) => {
  const ids = [];
  for (const title of names) ids.push((await create({ title })).json().id);
  return ids;
};

test('a task moves to the top, to the bottom and by one', async () => {
  const [a, b, c] = await createAll(['A', 'B', 'C', 'D']);

  const top = await move(c, 0);
  assert.equal(top.statusCode, 200);
  assert.equal(top.json().position, 0);
  assert.equal(await titles(), 'CABD');
  await move(a, 3);
  assert.equal(await titles(), 'CBDA');
  await move(b, 2);
  assert.equal(await titles(), 'CDBA');
  assert.equal((await move(b, 2)).statusCode, 200);
  assert.deepEqual((await list()).map((t) => t.position), [0, 1, 2, 3]);
});

test('a bad position returns 400 and changes nothing', async () => {
  const [a] = await createAll(['A', 'B']);
  for (const position of [undefined, null, -1, 2, 1.5, '1', 1e20]) {
    const res = await move(a, position);
    assert.equal(res.statusCode, 400, String(position));
    assert.equal(typeof res.json().error, 'string');
  }
  assert.equal(await titles(), 'AB');
});

test('moving an unknown task returns 404 and a done task 409', async () => {
  const [a] = await createAll(['A', 'B']);
  assert.equal((await move(999, 0)).statusCode, 404);
  assert.equal((await move('abc', 0)).statusCode, 404);
  await complete(a);
  assert.equal((await move(a, 0)).statusCode, 409);
});

test('moves and creates at once leave no duplicate or missing positions', async () => {
  const ids = await createAll(['A', 'B', 'C', 'D', 'E']);
  const responses = await Promise.all([
    ...ids.map((id, i) => move(id, (i + 2) % 5)),
    ...['F', 'G', 'H'].map((title) => create({ title })),
  ]);
  assert.ok(responses.every((r) => r.statusCode < 300));
  assert.deepEqual((await list()).map((t) => t.position), [0, 1, 2, 3, 4, 5, 6, 7]);
});

test('a repeating task completed after a move puts the next one at the bottom', async () => {
  await createAll(['A', 'B']);
  const { id } = (await create({ title: 'R', recurrence: 'daily' })).json();
  await move(id, 0);
  await complete(id);
  assert.equal(await titles(), 'ABR');
  assert.deepEqual((await list()).map((t) => t.position), [0, 1, 2]);
});

// Creates a weekdays task with the given due date and returns the next due date.
const nextWeekday = async (due_date) => {
  const { id } = (await create({ title: 'Clean', due_date, recurrence: 'weekdays' })).json();
  return (await nextOf(id)).due_date;
};

test('a weekdays task comes back the next day from Monday to Thursday', async () => {
  assert.equal(await nextWeekday('2026-12-14'), '2026-12-15');
  assert.equal(await nextWeekday('2026-12-17'), '2026-12-18');
});

test('a weekdays task due Friday, Saturday or Sunday comes back on Monday', async () => {
  for (const day of ['2026-12-18', '2026-12-19', '2026-12-20']) {
    assert.equal(await nextWeekday(day), '2026-12-21', day);
  }
  assert.equal(await nextWeekday('2027-01-01'), '2027-01-04'); // across a year end
});

test('a weekend due date is kept, and the next weekdays task goes to the bottom', async () => {
  const res = await create({ title: 'W', due_date: '2026-12-19', recurrence: 'weekdays' });
  assert.equal(res.statusCode, 201);
  assert.equal(res.json().due_date, '2026-12-19');
  await create({ title: 'B' });

  const next = await nextOf(res.json().id);
  assert.equal(next.recurrence, 'weekdays');
  assert.equal(next.position, 1);
  assert.equal(await titles(), 'BW');
});

test('a daily task still comes back on a Saturday', async () => {
  const { id } = (await create({ title: 'D', due_date: '2026-12-18', recurrence: 'daily' })).json();
  assert.equal((await nextOf(id)).due_date, '2026-12-19');
});
