-- Up Migration
ALTER TABLE tasks
ADD COLUMN IF NOT EXISTS position integer NOT NULL DEFAULT 0;

-- Down Migration
ALTER TABLE tasks
DROP COLUMN IF EXISTS position;
