-- Allow the Monday-to-Friday recurrence (TICKET-6). No rows change.
ALTER TABLE "tasks"
    DROP CONSTRAINT "tasks_recurrence_check",
    ADD CONSTRAINT "tasks_recurrence_check" CHECK ("recurrence" IN ('daily', 'weekly', 'monthly', 'weekdays'));
