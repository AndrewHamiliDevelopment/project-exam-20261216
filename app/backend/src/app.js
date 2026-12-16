const Fastify = require('fastify');
const { nextDueDate } = require('./recurrence');

const RECURRENCES = ['daily', 'weekly', 'monthly', 'weekdays'];
const MAX_ID = 2147483647; // largest value of a serial column

class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function toTask(row) {
  return {
    id: row.id,
    title: row.title,
    due_date: row.due_date ? row.due_date.toISOString().slice(0, 10) : null,
    recurrence: row.recurrence,
    done: row.done,
    position: row.position,
  };
}

function parseTitle(value) {
  if (typeof value !== 'string') throw new ApiError(400, 'title is required and must be text');
  const title = value.trim();
  // Count code points, as PostgreSQL does, so an emoji is one character.
  const length = [...title].length;
  // PostgreSQL text cannot hold a NUL character.
  if (length < 1 || length > 200 || title.includes('\0')) {
    throw new ApiError(400, 'title must be 1 to 200 characters');
  }
  return title;
}

function parseDueDate(value) {
  if (value === undefined || value === null) return null;
  const message = 'due_date must be a real date as YYYY-MM-DD';
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new ApiError(400, message);
  }
  const date = new Date(`${value}T00:00:00Z`);
  // JavaScript turns 2026-02-30 into 2 March, so compare with the input.
  // There is no year 0 in PostgreSQL.
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value || value.startsWith('0000')) {
    throw new ApiError(400, message);
  }
  return date;
}

function parseRecurrence(value) {
  if (value === undefined || value === null) return null;
  if (!RECURRENCES.includes(value)) {
    throw new ApiError(400, 'recurrence must be daily, weekly, monthly, weekdays or null');
  }
  return value;
}

function parseId(value) {
  const id = Number(value);
  if (!/^\d+$/.test(value) || id > MAX_ID) throw new ApiError(404, 'task not found');
  return id;
}

// Everything that reads or writes positions runs under one lock, so two
// requests cannot give out the same position or leave a gap.
function withPositionLock(prisma, work) {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(1)`;
    return work(tx);
  });
}

function buildApp({ prisma, logger = false }) {
  const app = Fastify({ logger });

  // Accept an empty body sent as JSON (for example on "complete").
  const parseJson = app.getDefaultJsonParser('error', 'error');
  app.addContentTypeParser('application/json', { parseAs: 'string' }, (request, body, done) => {
    if (body === '') return done(null, undefined);
    parseJson(request, body, done);
  });

  app.setErrorHandler((error, request, reply) => {
    if (error.statusCode >= 400 && error.statusCode < 500) {
      return reply.code(error.statusCode).send({ error: error.message });
    }
    request.log.error(error);
    return reply.code(500).send({ error: 'internal server error' });
  });

  app.setNotFoundHandler((request, reply) => reply.code(404).send({ error: 'not found' }));

  app.post('/api/tasks', async (request, reply) => {
    const body = request.body;
    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
      throw new ApiError(400, 'body must be a JSON object');
    }
    const data = {
      title: parseTitle(body.title),
      due_date: parseDueDate(body.due_date),
      recurrence: parseRecurrence(body.recurrence),
    };

    const row = await withPositionLock(prisma, async (tx) => {
      const position = await tx.task.count({ where: { done: false } });
      const month_day = data.recurrence === 'monthly' ? (data.due_date?.getUTCDate() ?? null) : null;
      return tx.task.create({ data: { ...data, month_day, position } });
    });
    return reply.code(201).send(toTask(row));
  });

  app.get('/api/tasks', async () => {
    const rows = await prisma.task.findMany({
      where: { done: false },
      orderBy: { position: 'asc' },
    });
    return rows.map(toTask);
  });

  app.post('/api/tasks/:id/complete', async (request) => {
    const id = parseId(request.params.id);

    const { done, next } = await withPositionLock(prisma, async (tx) => {
      const task = await tx.task.findUnique({ where: { id } });
      if (!task) throw new ApiError(404, 'task not found');
      if (task.done) throw new ApiError(409, 'task is already done');

      const done = await tx.task.update({ where: { id }, data: { done: true } });
      await tx.task.updateMany({
        where: { done: false, position: { gt: task.position } },
        data: { position: { decrement: 1 } },
      });
      if (!task.recurrence) return { done, next: null };

      // At the bottom: it is not due yet, so it must not take the finished task's place.
      const next = await tx.task.create({
        data: {
          title: task.title,
          recurrence: task.recurrence,
          month_day: task.month_day,
          due_date: nextDueDate(task.due_date, task.recurrence, task.month_day),
          position: await tx.task.count({ where: { done: false } }),
        },
      });
      return { done, next };
    });
    return { task: toTask(done), next: next && toTask(next) };
  });

  app.put('/api/tasks/:id/position', async (request) => {
    const id = parseId(request.params.id);
    const to = request.body?.position;
    const message = 'position must be a whole number from 0 to the number of open tasks minus 1';
    if (!Number.isInteger(to) || to < 0) throw new ApiError(400, message);

    const row = await withPositionLock(prisma, async (tx) => {
      const task = await tx.task.findUnique({ where: { id } });
      if (!task) throw new ApiError(404, 'task not found');
      if (task.done) throw new ApiError(409, 'task is already done');
      if (to >= (await tx.task.count({ where: { done: false } }))) throw new ApiError(400, message);

      const from = task.position;
      if (to === from) return task;
      // Shift the tasks between the two places by one to make room.
      await tx.task.updateMany({
        where: { done: false, position: to < from ? { gte: to, lt: from } : { gt: from, lte: to } },
        data: { position: to < from ? { increment: 1 } : { decrement: 1 } },
      });
      return tx.task.update({ where: { id }, data: { position: to } });
    });
    return toTask(row);
  });

  return app;
}

module.exports = { buildApp };
