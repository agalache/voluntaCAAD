-- VoluntaCAAD - Migración 0004: patologías, restricciones y jaulas
-- Compatible con SQLite / Cloudflare D1

CREATE TABLE dog_pathologies (
  id TEXT PRIMARY KEY NOT NULL,
  dog_id TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  diagnosed_at TEXT,
  resolved_at TEXT,
  care_notes TEXT,
  registered_by TEXT NOT NULL,
  updated_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (dog_id) REFERENCES dogs(id),
  FOREIGN KEY (registered_by) REFERENCES users(id),
  FOREIGN KEY (updated_by) REFERENCES users(id),
  CHECK (length(trim(name)) > 0),
  CHECK (status IN ('active', 'resolved')),
  CHECK (diagnosed_at IS NULL OR resolved_at IS NULL OR resolved_at >= diagnosed_at),
  CHECK (status != 'active' OR resolved_at IS NULL)
);

CREATE TABLE dog_restrictions (
  id TEXT PRIMARY KEY NOT NULL,
  dog_id TEXT NOT NULL,
  restriction_type TEXT NOT NULL DEFAULT 'other',
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  valid_from TEXT,
  valid_until TEXT,
  deactivated_at TEXT,
  deactivation_reason TEXT,
  registered_by TEXT NOT NULL,
  updated_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (dog_id) REFERENCES dogs(id),
  FOREIGN KEY (registered_by) REFERENCES users(id),
  FOREIGN KEY (updated_by) REFERENCES users(id),
  CHECK (restriction_type IN (
    'duration',
    'intensity',
    'terrain',
    'equipment',
    'handling',
    'feeding',
    'other'
  )),
  CHECK (length(trim(title)) > 0),
  CHECK (length(trim(description)) > 0),
  CHECK (status IN ('active', 'inactive')),
  CHECK (valid_from IS NULL OR valid_until IS NULL OR valid_until >= valid_from)
);

CREATE TABLE kennels (
  id TEXT PRIMARY KEY NOT NULL,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (length(trim(code)) > 0),
  CHECK (length(trim(name)) > 0),
  CHECK (typeof(is_active) = 'integer' AND is_active IN (0, 1))
);

CREATE TABLE dog_kennel_assignments (
  id TEXT PRIMARY KEY NOT NULL,
  dog_id TEXT NOT NULL,
  kennel_id TEXT NOT NULL,
  assigned_at TEXT NOT NULL,
  ended_at TEXT,
  assigned_by TEXT NOT NULL,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (dog_id) REFERENCES dogs(id),
  FOREIGN KEY (kennel_id) REFERENCES kennels(id),
  FOREIGN KEY (assigned_by) REFERENCES users(id),
  CHECK (ended_at IS NULL OR ended_at >= assigned_at)
);

CREATE INDEX idx_dog_pathologies_dog_status
  ON dog_pathologies(dog_id, status);

CREATE INDEX idx_dog_restrictions_dog_status_type
  ON dog_restrictions(dog_id, status, restriction_type);

CREATE INDEX idx_kennels_is_active
  ON kennels(is_active);

CREATE UNIQUE INDEX idx_dog_kennel_one_active
  ON dog_kennel_assignments(dog_id)
  WHERE ended_at IS NULL;
CREATE INDEX idx_dog_kennel_active_kennel
  ON dog_kennel_assignments(kennel_id)
  WHERE ended_at IS NULL;
CREATE INDEX idx_dog_kennel_dog_history
  ON dog_kennel_assignments(dog_id, assigned_at DESC);
