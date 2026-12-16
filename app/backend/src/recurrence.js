// All arithmetic is in UTC, so time zones cannot shift the day.
// setUTCFullYear is used because Date.UTC reads years 0-99 as 1900-1999.

function nextDueDate(dueDate, recurrence, monthDay) {
  if (!dueDate) return null;
  const next = new Date(dueDate);
  if (recurrence === 'daily') {
    next.setUTCDate(next.getUTCDate() + 1);
  } else if (recurrence === 'weekdays') {
    // Always move at least one day, then skip Sunday (0) and Saturday (6).
    do {
      next.setUTCDate(next.getUTCDate() + 1);
    } while (next.getUTCDay() === 0 || next.getUTCDay() === 6);
  } else if (recurrence === 'weekly') {
    next.setUTCDate(next.getUTCDate() + 7);
  } else {
    // Day 0 of the month after next is the last day of next month.
    next.setUTCFullYear(dueDate.getUTCFullYear(), dueDate.getUTCMonth() + 2, 0);
    next.setUTCDate(Math.min(monthDay ?? dueDate.getUTCDate(), next.getUTCDate()));
  }
  return next;
}

module.exports = { nextDueDate };
