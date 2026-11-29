-- Up Migration

CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  name text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS project_members (
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (project_id, user_id)
);

-- speed up all projects for user queries
CREATE INDEX IF NOT EXISTS project_members_user_id_idx
  ON project_members (user_id);

-- Down Migration

DROP TABLE IF EXISTS project_members;
DROP TABLE IF EXISTS projects;
