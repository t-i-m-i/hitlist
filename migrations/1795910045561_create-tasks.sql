-- Up Migration

CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  name text NOT NULL,
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  status_id integer NOT NULL REFERENCES statuses(id),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- tasks grouped by project;  filter by status inside a project;
CREATE INDEX IF NOT EXISTS tasks_project_id_status_id_idx ON tasks (project_id, status_id);

-- Down Migration

DROP TABLE IF EXISTS tasks;
