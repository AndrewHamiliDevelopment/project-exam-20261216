-- The original day of a monthly task, so a short month does not move later ones.
ALTER TABLE "tasks" ADD COLUMN "month_day" SMALLINT;

ALTER TABLE "tasks"
    ADD CONSTRAINT "tasks_month_day_check" CHECK ("month_day" BETWEEN 1 AND 31);

UPDATE "tasks"
    SET "month_day" = EXTRACT(DAY FROM "due_date")
    WHERE "recurrence" = 'monthly' AND "due_date" IS NOT NULL;
