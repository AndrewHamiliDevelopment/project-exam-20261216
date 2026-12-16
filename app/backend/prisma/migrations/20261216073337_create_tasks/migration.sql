-- CreateTable
CREATE TABLE "tasks" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "due_date" DATE,
    "recurrence" TEXT,
    "done" BOOLEAN NOT NULL DEFAULT false,
    "position" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "tasks_pkey" PRIMARY KEY ("id")
);

-- Added by hand: rules Prisma schema cannot express.
ALTER TABLE "tasks"
    ADD CONSTRAINT "tasks_title_check" CHECK (char_length(btrim("title", E' \t\r\n')) BETWEEN 1 AND 200),
    ADD CONSTRAINT "tasks_recurrence_check" CHECK ("recurrence" IN ('daily', 'weekly', 'monthly')),
    ADD CONSTRAINT "tasks_position_check" CHECK ("position" >= 0);

CREATE INDEX "tasks_open_position_idx" ON "tasks" ("position") WHERE "done" = false;
