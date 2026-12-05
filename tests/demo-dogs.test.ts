import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import {
  assertIntegrityPragmas,
  assertSqliteError,
  createInMemoryDatabase,
} from './migration-helper.ts'

const ALL_MIGRATIONS = [
  '0001_members_users.sql',
  '0002_memberships_activities.sql',
  '0003_dogs.sql',
  '0004_dog_health_kennels.sql',
  '0005_audit.sql',
]

const INITIAL_SEED_SQL = readFileSync(
  join(process.cwd(), 'backend', 'seeds', 'initial_configuration.sql'),
  'utf8',
)

const DEMO_MEMBERS_SQL = readFileSync(
  join(process.cwd(), 'backend', 'seeds', 'dev', '001_demo_members.sql'),
  'utf8',
)

const MANAGER_USER_ID = '22222222-0002-4000-8000-000000000001'
const TS = '2026-12-05T10:00:00Z'

function createBaseDb() {
  const db = createInMemoryDatabase(ALL_MIGRATIONS)
  db.exec(INITIAL_SEED_SQL)
  db.exec(DEMO_MEMBERS_SQL)
  return db
}

describe('Reglas generales de perros, estancias y colisiones (datos sintéticos)', () => {
  it('verifica que un perro presente tiene estancia abierta, un perro fuera del centro no, y un reingreso conserva estancias cerradas + una única abierta', () => {
    const db = createBaseDb()

    // Perro presente con reingreso (1 estancia histórica cerrada + 1 estancia actual abierta)
    db.exec(`
      INSERT INTO dogs (id, name, is_gpp, status, walking_status, walking_difficulty, last_walk_status, created_at, updated_at)
      VALUES ('aaaaaaaa-0001-4000-8000-000000000001', 'PERRO_PRESENTE_SINTETICO', 0, 'available', 'allowed', 'easy', 'unknown', '${TS}', '${TS}');

      INSERT INTO dog_stays (id, dog_id, entry_date, is_entry_date_estimated, exit_date, is_open, registered_by, created_at, updated_at)
      VALUES
        ('aaaaaaaa-0003-4000-8000-000000000001', 'aaaaaaaa-0001-4000-8000-000000000001', '2025-02-01', 0, '2025-09-01', 0, '${MANAGER_USER_ID}', '${TS}', '${TS}'),
        ('aaaaaaaa-0003-4000-8000-000000000002', 'aaaaaaaa-0001-4000-8000-000000000001', '2026-03-10', 0, NULL, 1, '${MANAGER_USER_ID}', '${TS}', '${TS}');
    `)

    // Perro fuera del centro (acogida externa / adoptado) sin estancia abierta
    db.exec(`
      INSERT INTO dogs (id, name, is_gpp, status, walking_status, walking_difficulty, last_walk_status, created_at, updated_at)
      VALUES ('aaaaaaaa-0001-4000-8000-000000000002', 'PERRO_EXTERNO_SINTETICO', 1, 'therapeutic_foster', 'not_allowed', 'unknown', 'unknown', '${TS}', '${TS}');

      INSERT INTO dog_stays (id, dog_id, entry_date, is_entry_date_estimated, exit_date, is_open, registered_by, created_at, updated_at)
      VALUES ('aaaaaaaa-0003-4000-8000-000000000003', 'aaaaaaaa-0001-4000-8000-000000000002', '2024-01-15', 0, '2026-11-15', 0, '${MANAGER_USER_ID}', '${TS}', '${TS}');
    `)

    assertIntegrityPragmas(db)

    const presentOpen = (
      db.prepare("SELECT COUNT(*) AS c FROM dog_stays WHERE dog_id = 'aaaaaaaa-0001-4000-8000-000000000001' AND is_open = 1").get() as { c: number }
    ).c
    const presentClosed = (
      db.prepare("SELECT COUNT(*) AS c FROM dog_stays WHERE dog_id = 'aaaaaaaa-0001-4000-8000-000000000001' AND is_open = 0").get() as { c: number }
    ).c
    const externalOpen = (
      db.prepare("SELECT COUNT(*) AS c FROM dog_stays WHERE dog_id = 'aaaaaaaa-0001-4000-8000-000000000002' AND is_open = 1").get() as { c: number }
    ).c

    assert.equal(presentOpen, 1)
    assert.equal(presentClosed, 1)
    assert.equal(externalOpen, 0)

    // No se permite una segunda estancia abierta para el mismo perro
    assertSqliteError(() => {
      db.exec(`
        INSERT INTO dog_stays (id, dog_id, entry_date, is_entry_date_estimated, exit_date, is_open, registered_by, created_at, updated_at)
        VALUES ('aaaaaaaa-0003-4000-8000-000000000004', 'aaaaaaaa-0001-4000-8000-000000000001', '2026-12-01', 0, NULL, 1, '${MANAGER_USER_ID}', '${TS}', '${TS}');
      `)
    }, /UNIQUE/)
  })

  it('demuestra que ON CONFLICT(id) DO NOTHING oculta colisiones de UUID ajeno y que reference UNIQUE las rechaza', () => {
    const db = createBaseDb()

    // Registro ajeno preexistente con el mismo UUID reservado
    db.exec(`
      INSERT INTO dogs (id, name, is_gpp, status, walking_status, walking_difficulty, last_walk_status, created_at, updated_at)
      VALUES ('33333333-0001-4000-8000-000000000001', 'PERRO_AJENO_PREEXISTENTE', 0, 'available', 'allowed', 'easy', 'unknown', '${TS}', '${TS}');

      INSERT INTO dog_references (id, dog_id, reference, is_current, created_at, updated_at)
      VALUES ('bbbbbbbb-0002-4000-8000-000000000001', '33333333-0001-4000-8000-000000000001', 'SYNTH-2026-0001', 1, '${TS}', '${TS}');
    `)

    // ON CONFLICT(id) DO NOTHING ignora silenciosamente la colisión si no hay comprobación previa
    db.exec(`
      INSERT INTO dogs (id, name, is_gpp, status, walking_status, walking_difficulty, last_walk_status, created_at, updated_at)
      VALUES ('33333333-0001-4000-8000-000000000001', 'PERRO_DEMO_COLISION', 1, 'available', 'allowed', 'easy', 'unknown', '${TS}', '${TS}')
      ON CONFLICT(id) DO NOTHING;
    `)

    const row = db.prepare("SELECT name FROM dogs WHERE id = '33333333-0001-4000-8000-000000000001'").get() as { name: string }
    assert.equal(row.name, 'PERRO_AJENO_PREEXISTENTE')

    // En cambio, una colisión de referencia con distinto id sí falla por UNIQUE(reference)
    assertSqliteError(() => {
      db.exec(`
        INSERT INTO dog_references (id, dog_id, reference, is_current, created_at, updated_at)
        VALUES ('bbbbbbbb-0002-4000-8000-000000000002', '33333333-0001-4000-8000-000000000001', 'SYNTH-2026-0001', 0, '${TS}', '${TS}')
        ON CONFLICT(id) DO NOTHING;
      `)
    }, /UNIQUE/)
  })
})
