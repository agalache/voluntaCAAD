-- VoluntaCAAD - Migración 0001: tablas members y users
-- Compatible con SQLite / Cloudflare D1

CREATE TABLE members (
  id TEXT PRIMARY KEY NOT NULL,
  membership_number INTEGER NOT NULL UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  identity_document TEXT,
  birth_date TEXT,
  phone TEXT,
  postal_code TEXT,
  city TEXT,
  joined_at TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  left_at TEXT,
  leaving_reason TEXT,
  internal_notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (typeof(membership_number) = 'integer' AND membership_number > 0),
  CHECK (length(trim(first_name)) > 0),
  CHECK (length(trim(last_name)) > 0),
  CHECK (status IN ('pending', 'active', 'inactive')),
  CHECK (joined_at IS NULL OR left_at IS NULL OR left_at >= joined_at)
);

CREATE TABLE users (
  id TEXT PRIMARY KEY NOT NULL,
  member_id TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  google_sub TEXT UNIQUE,
  role TEXT NOT NULL DEFAULT 'member',
  status TEXT NOT NULL DEFAULT 'pending',
  preferred_language TEXT NOT NULL DEFAULT 'ca',
  senior_mode INTEGER NOT NULL DEFAULT 0,
  last_login_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id),
  CHECK (length(trim(email)) > 0),
  CHECK (role IN ('manager', 'member')),
  CHECK (status IN ('pending', 'active', 'blocked', 'disabled')),
  CHECK (preferred_language IN ('ca', 'es')),
  CHECK (senior_mode IN (0, 1))
);

CREATE INDEX idx_members_status ON members(status);
CREATE INDEX idx_members_last_name_first_name ON members(last_name, first_name);
CREATE INDEX idx_users_role_status ON users(role, status);
