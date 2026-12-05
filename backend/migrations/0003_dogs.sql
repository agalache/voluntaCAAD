-- VoluntaCAAD - Migración 0003: perros, referencias, estancias e histórico de estados
-- Compatible con SQLite / Cloudflare D1

CREATE TABLE dogs (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  breed TEXT,
  sex TEXT DEFAULT 'unknown',
  birth_date TEXT,
  is_birth_date_estimated INTEGER,
  age_category TEXT DEFAULT 'unknown',
  size_category TEXT DEFAULT 'unknown',
  is_gpp INTEGER NOT NULL,
  origin TEXT,
  status TEXT NOT NULL DEFAULT 'unknown',
  status_notes TEXT,
  walking_status TEXT NOT NULL DEFAULT 'pending_assessment',
  walking_difficulty TEXT NOT NULL DEFAULT 'unknown',
  walking_restriction_reason TEXT,
  walking_notes TEXT,
  max_walk_minutes INTEGER,
  legacy_last_walk_date TEXT,
  last_walk_status TEXT NOT NULL DEFAULT 'unknown',
  dog_reactivity TEXT NOT NULL DEFAULT 'unknown',
  male_dog_compatibility TEXT NOT NULL DEFAULT 'unknown',
  female_dog_compatibility TEXT NOT NULL DEFAULT 'unknown',
  cat_compatibility TEXT NOT NULL DEFAULT 'unknown',
  child_compatibility TEXT NOT NULL DEFAULT 'unknown',
  behavior_notes TEXT,
  socialization_notes TEXT,
  last_socialization_at TEXT,
  event_notes TEXT,
  health_assessed_at TEXT,
  health_updated_at TEXT,
  health_updated_by TEXT,
  health_notes TEXT,
  special_care_notes TEXT,
  physical_restrictions TEXT,
  official_profile_url TEXT,
  external_adoption_url TEXT,
  drive_folder_url TEXT,
  profile_image_reference TEXT,
  last_post_at TEXT,
  last_reel_at TEXT,
  media_status TEXT NOT NULL DEFAULT 'unknown',
  promotion_priority TEXT NOT NULL DEFAULT 'normal',
  promotion_notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (health_updated_by) REFERENCES users(id),
  CHECK (length(trim(name)) > 0),
  CHECK (sex IS NULL OR sex IN ('male', 'female', 'unknown')),
  CHECK (
    is_birth_date_estimated IS NULL
    OR (typeof(is_birth_date_estimated) = 'integer' AND is_birth_date_estimated IN (0, 1))
  ),
  CHECK (
    age_category IS NULL
    OR age_category IN ('puppy', 'young', 'adult', 'senior', 'unknown')
  ),
  CHECK (
    size_category IS NULL
    OR size_category IN ('small', 'medium', 'large', 'unknown')
  ),
  CHECK (typeof(is_gpp) = 'integer' AND is_gpp IN (0, 1)),
  CHECK (status IN (
    'available',
    'pre_adopted',
    'adopted',
    'reclaimed',
    'fostered',
    'therapeutic_foster',
    'deceased',
    'inactive',
    'unknown'
  )),
  CHECK (walking_status IN (
    'allowed',
    'temporarily_restricted',
    'staff_only',
    'not_allowed',
    'pending_assessment'
  )),
  CHECK (walking_difficulty IN (
    'very_easy',
    'easy',
    'moderate',
    'difficult',
    'unknown'
  )),
  CHECK (
    max_walk_minutes IS NULL
    OR (typeof(max_walk_minutes) = 'integer' AND max_walk_minutes > 0)
  ),
  CHECK (last_walk_status IN ('known', 'never_walked', 'unknown')),
  CHECK (
    (last_walk_status = 'known' AND legacy_last_walk_date IS NOT NULL AND length(trim(legacy_last_walk_date)) > 0)
    OR (last_walk_status IN ('never_walked', 'unknown') AND legacy_last_walk_date IS NULL)
  ),
  CHECK (dog_reactivity IN ('reactive', 'non_reactive', 'occasionally_reactive', 'unknown')),
  CHECK (male_dog_compatibility IN ('compatible', 'incompatible', 'selective', 'unknown')),
  CHECK (female_dog_compatibility IN ('compatible', 'incompatible', 'selective', 'unknown')),
  CHECK (cat_compatibility IN ('compatible', 'incompatible', 'unknown')),
  CHECK (child_compatibility IN ('compatible', 'incompatible', 'unknown')),
  CHECK (media_status IN ('available', 'insufficient', 'unavailable', 'unknown')),
  CHECK (promotion_priority IN ('normal', 'urgent', 'special'))
);

CREATE TABLE dog_references (
  id TEXT PRIMARY KEY NOT NULL,
  dog_id TEXT NOT NULL,
  reference TEXT NOT NULL UNIQUE,
  valid_from TEXT,
  valid_until TEXT,
  is_current INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (dog_id) REFERENCES dogs(id),
  CHECK (length(trim(reference)) > 0),
  CHECK (typeof(is_current) = 'integer' AND is_current IN (0, 1)),
  CHECK (valid_from IS NULL OR valid_until IS NULL OR valid_until >= valid_from)
);

CREATE TABLE dog_stays (
  id TEXT PRIMARY KEY NOT NULL,
  dog_id TEXT NOT NULL,
  entry_date TEXT NOT NULL,
  is_entry_date_estimated INTEGER NOT NULL DEFAULT 0,
  exit_date TEXT,
  entry_reason TEXT,
  exit_reason TEXT,
  is_open INTEGER NOT NULL,
  notes TEXT,
  registered_by TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (dog_id) REFERENCES dogs(id),
  FOREIGN KEY (registered_by) REFERENCES users(id),
  CHECK (
    entry_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'
    AND entry_date NOT LIKE '0000-%'
    AND date(entry_date, '+0 days') IS entry_date
  ),
  CHECK (
    exit_date IS NULL
    OR (
      exit_date GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]'
      AND exit_date NOT LIKE '0000-%'
      AND date(exit_date, '+0 days') IS exit_date
    )
  ),
  CHECK (typeof(is_entry_date_estimated) = 'integer' AND is_entry_date_estimated IN (0, 1)),
  CHECK (typeof(is_open) = 'integer' AND is_open IN (0, 1)),
  CHECK (exit_date IS NULL OR exit_date >= entry_date),
  CHECK (is_open = 0 OR exit_date IS NULL)
);

CREATE TABLE dog_status_history (
  id TEXT PRIMARY KEY NOT NULL,
  dog_id TEXT NOT NULL,
  previous_status TEXT,
  new_status TEXT NOT NULL,
  changed_at TEXT NOT NULL,
  changed_by TEXT,
  reason TEXT,
  notes TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (dog_id) REFERENCES dogs(id),
  FOREIGN KEY (changed_by) REFERENCES users(id),
  CHECK (
    previous_status IS NULL
    OR previous_status IN (
      'available',
      'pre_adopted',
      'adopted',
      'reclaimed',
      'fostered',
      'therapeutic_foster',
      'deceased',
      'inactive',
      'unknown'
    )
  ),
  CHECK (new_status IN (
    'available',
    'pre_adopted',
    'adopted',
    'reclaimed',
    'fostered',
    'therapeutic_foster',
    'deceased',
    'inactive',
    'unknown'
  ))
);

CREATE INDEX idx_dogs_name ON dogs(name);
CREATE INDEX idx_dogs_status ON dogs(status);
CREATE INDEX idx_dogs_is_gpp ON dogs(is_gpp);
CREATE INDEX idx_dogs_walking ON dogs(walking_status, walking_difficulty);
CREATE INDEX idx_dogs_last_walk ON dogs(last_walk_status, legacy_last_walk_date);

CREATE UNIQUE INDEX idx_dog_references_one_current
  ON dog_references(dog_id)
  WHERE is_current = 1;
CREATE INDEX idx_dog_references_dog_id ON dog_references(dog_id);

CREATE UNIQUE INDEX idx_dog_stays_one_open
  ON dog_stays(dog_id)
  WHERE is_open = 1;
CREATE INDEX idx_dog_stays_dog_entry ON dog_stays(dog_id, entry_date);

CREATE INDEX idx_dog_status_history_dog_changed
  ON dog_status_history(dog_id, changed_at DESC);
