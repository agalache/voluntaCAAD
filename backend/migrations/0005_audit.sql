-- VoluntaCAAD - Migración 0005: tabla de auditoría técnica (audit_logs)
-- Compatible con SQLite / Cloudflare D1

CREATE TABLE audit_logs (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  previous_values TEXT,
  new_values TEXT,
  description TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id),
  CHECK (length(trim(action)) > 0),
  CHECK (length(trim(entity_type)) > 0),
  CHECK (length(trim(entity_id)) > 0),
  CHECK (previous_values IS NULL OR json_valid(previous_values) = 1),
  CHECK (new_values IS NULL OR json_valid(new_values) = 1),
  CHECK (length(trim(created_at)) > 0)
);

CREATE INDEX idx_audit_logs_entity
  ON audit_logs(entity_type, entity_id, created_at DESC);

CREATE INDEX idx_audit_logs_user
  ON audit_logs(user_id, created_at DESC);

CREATE INDEX idx_audit_logs_created_at
  ON audit_logs(created_at DESC);

CREATE INDEX idx_audit_logs_action_created
  ON audit_logs(action, created_at DESC);
