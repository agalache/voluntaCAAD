-- VoluntaCAAD - Migración 0002: cuotas, pagos, actividades y licencias GPP
-- Compatible con SQLite / Cloudflare D1

CREATE TABLE membership_fees (
  year INTEGER PRIMARY KEY NOT NULL,
  amount_cents INTEGER NOT NULL,
  valid_from TEXT NOT NULL,
  valid_until TEXT NOT NULL,
  renewal_deadline TEXT NOT NULL,
  created_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (created_by) REFERENCES users(id),
  CHECK (typeof(year) = 'integer' AND year > 0 AND year <= 9999),
  CHECK (typeof(amount_cents) = 'integer' AND amount_cents > 0),
  CHECK (valid_from = printf('%04d-01-01', year)),
  CHECK (valid_until = printf('%04d-12-31', year)),
  CHECK (renewal_deadline = printf('%04d-01-31', year)),
  CHECK (valid_from <= valid_until)
);

CREATE TABLE membership_payments (
  id TEXT PRIMARY KEY NOT NULL,
  member_id TEXT NOT NULL,
  year INTEGER NOT NULL,
  total_amount_cents INTEGER NOT NULL,
  fee_amount_cents INTEGER NOT NULL,
  donation_amount_cents INTEGER NOT NULL DEFAULT 0,
  paid_at TEXT NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'bank_transfer',
  payment_reference TEXT,
  document_reference TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  registered_by TEXT NOT NULL,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id),
  FOREIGN KEY (year) REFERENCES membership_fees(year),
  FOREIGN KEY (registered_by) REFERENCES users(id),
  CHECK (typeof(total_amount_cents) = 'integer' AND total_amount_cents >= 0),
  CHECK (typeof(fee_amount_cents) = 'integer' AND fee_amount_cents >= 0),
  CHECK (typeof(donation_amount_cents) = 'integer' AND donation_amount_cents >= 0),
  CHECK (total_amount_cents = fee_amount_cents + donation_amount_cents),
  CHECK (payment_method = 'bank_transfer'),
  CHECK (status IN ('pending', 'confirmed', 'cancelled'))
);

CREATE TABLE volunteer_activities (
  id TEXT PRIMARY KEY NOT NULL,
  code TEXT NOT NULL UNIQUE,
  name_es TEXT NOT NULL,
  name_ca TEXT NOT NULL,
  description_es TEXT NOT NULL,
  description_ca TEXT NOT NULL,
  requires_training INTEGER NOT NULL,
  requires_accompaniment INTEGER NOT NULL,
  has_calendar INTEGER NOT NULL DEFAULT 0,
  is_enabled INTEGER NOT NULL DEFAULT 1,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  CHECK (length(trim(code)) > 0),
  CHECK (length(trim(name_es)) > 0),
  CHECK (length(trim(name_ca)) > 0),
  CHECK (typeof(requires_training) = 'integer' AND requires_training IN (0, 1)),
  CHECK (typeof(requires_accompaniment) = 'integer' AND requires_accompaniment IN (0, 1)),
  CHECK (typeof(has_calendar) = 'integer' AND has_calendar IN (0, 1)),
  CHECK (typeof(is_enabled) = 'integer' AND is_enabled IN (0, 1)),
  CHECK (typeof(display_order) = 'integer' AND display_order >= 0)
);

CREATE TABLE member_activities (
  id TEXT PRIMARY KEY NOT NULL,
  member_id TEXT NOT NULL,
  activity_id TEXT NOT NULL,
  status TEXT NOT NULL,
  assigned_at TEXT NOT NULL,
  assigned_by TEXT NOT NULL,
  training_completed_at TEXT,
  training_validated_by TEXT,
  accompaniment_completed_at TEXT,
  accompaniment_validated_by TEXT,
  enabled_at TEXT,
  enabled_by TEXT,
  suspended_at TEXT,
  suspension_reason TEXT,
  ended_at TEXT,
  experience_level TEXT,
  experience_validated_at TEXT,
  experience_validated_by TEXT,
  internal_notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (member_id, activity_id),
  FOREIGN KEY (member_id) REFERENCES members(id),
  FOREIGN KEY (activity_id) REFERENCES volunteer_activities(id),
  FOREIGN KEY (assigned_by) REFERENCES users(id),
  FOREIGN KEY (training_validated_by) REFERENCES users(id),
  FOREIGN KEY (accompaniment_validated_by) REFERENCES users(id),
  FOREIGN KEY (enabled_by) REFERENCES users(id),
  FOREIGN KEY (experience_validated_by) REFERENCES users(id),
  CHECK (status IN (
    'pending_training',
    'pending_accompaniment',
    'pending_approval',
    'enabled',
    'suspended',
    'ended'
  )),
  CHECK (
    experience_level IS NULL
    OR experience_level IN ('initial', 'intermediate', 'advanced')
  ),
  CHECK (enabled_at IS NULL OR enabled_at >= assigned_at),
  CHECK (ended_at IS NULL OR ended_at >= assigned_at)
);

CREATE TABLE gpp_licenses (
  id TEXT PRIMARY KEY NOT NULL,
  member_id TEXT NOT NULL,
  license_number TEXT NOT NULL,
  issuing_authority TEXT NOT NULL,
  issued_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  caad_authorized INTEGER NOT NULL DEFAULT 0,
  document_reference TEXT,
  validation_status TEXT NOT NULL DEFAULT 'pending',
  validated_by TEXT,
  validated_at TEXT,
  internal_notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (member_id) REFERENCES members(id),
  FOREIGN KEY (validated_by) REFERENCES users(id),
  CHECK (length(trim(license_number)) > 0),
  CHECK (length(trim(issuing_authority)) > 0),
  CHECK (typeof(caad_authorized) = 'integer' AND caad_authorized IN (0, 1)),
  CHECK (validation_status IN ('pending', 'valid', 'revoked')),
  CHECK (expires_at >= issued_at)
);

CREATE INDEX idx_membership_payments_member_year_status
  ON membership_payments(member_id, year, status);
CREATE INDEX idx_membership_payments_year_status
  ON membership_payments(year, status);
CREATE INDEX idx_volunteer_activities_enabled_order
  ON volunteer_activities(is_enabled, display_order);
CREATE INDEX idx_member_activities_activity_status
  ON member_activities(activity_id, status);
CREATE INDEX idx_member_activities_experience
  ON member_activities(experience_level)
  WHERE experience_level IS NOT NULL;
CREATE INDEX idx_gpp_licenses_member_status_expires
  ON gpp_licenses(member_id, validation_status, expires_at);
