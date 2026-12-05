import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { describe, it } from 'node:test'
import {
  checkSeedFiles,
  computeStatus,
  createConsistentBackup,
  executeClean,
  executeLoad,
  planClean,
  validateCliArgs,
  validateManifest,
  validateWranglerDevConfig,
} from '../scripts/lib/demo-manager.mjs'
import { assertIntegrityPragmas, createInMemoryDatabase } from './migration-helper.ts'

const ALL_MIGRATIONS = [
  '0001_members_users.sql',
  '0002_memberships_activities.sql',
  '0003_dogs.sql',
  '0004_dog_health_kennels.sql',
  '0005_audit.sql',
]

const INITIAL_SQL = readFileSync(
  join(process.cwd(), 'backend', 'seeds', 'initial_configuration.sql'),
  'utf8',
)

const TS = '2026-12-05T10:00:00Z'

function buildSyntheticManifest() {
  return {
    execution_id: 'synth-test-01',
    executed_at: TS,
    target_database: 'voluntacaad-dev',
    expected_total_records: 12,
    groups: {
      initial_configuration: {
        volunteer_activities: [
          '11111111-1111-4111-8111-111111111101',
          '11111111-1111-4111-8111-111111111102',
          '11111111-1111-4111-8111-111111111103',
          '11111111-1111-4111-8111-111111111104',
        ],
        membership_fees: [2026, 2027],
      },
      demo_members: {
        members: ['22222222-0001-4000-8000-000000000001'],
        users: ['22222222-0002-4000-8000-000000000001'],
        membership_payments: [],
        member_activities: [],
        gpp_licenses: [],
      },
      demo_dogs: {
        dogs: ['33333333-0001-4000-8000-000000000001'],
        dog_references: ['33333333-0002-4000-8000-000000000001'],
        dog_stays: ['33333333-0003-4000-8000-000000000001'],
        dog_status_history: [],
        dog_pathologies: [],
        dog_restrictions: [],
        kennels: ['33333333-0008-4000-8000-000000000001'],
        dog_kennel_assignments: ['33333333-0009-4000-8000-000000000001'],
      },
    },
  }
}

const SYNTH_SEED_SQL = `
  INSERT INTO members (id, membership_number, first_name, last_name, status, created_at, updated_at)
  VALUES ('22222222-0001-4000-8000-000000000001', 90001, 'Demo', 'Gestor', 'active', '${TS}', '${TS}');
  INSERT INTO users (id, member_id, email, role, status, preferred_language, senior_mode, created_at, updated_at)
  VALUES ('22222222-0002-4000-8000-000000000001', '22222222-0001-4000-8000-000000000001', 'm01@example.com', 'manager', 'active', 'ca', 0, '${TS}', '${TS}');
  INSERT INTO dogs (id, name, is_gpp, status, walking_status, walking_difficulty, last_walk_status, created_at, updated_at)
  VALUES ('33333333-0001-4000-8000-000000000001', 'PerroDemo', 0, 'available', 'allowed', 'easy', 'unknown', '${TS}', '${TS}');
  INSERT INTO dog_references (id, dog_id, reference, is_current, created_at, updated_at)
  VALUES ('33333333-0002-4000-8000-000000000001', '33333333-0001-4000-8000-000000000001', 'SYNTH-01', 1, '${TS}', '${TS}');
  INSERT INTO dog_stays (id, dog_id, entry_date, is_entry_date_estimated, is_open, registered_by, created_at, updated_at)
  VALUES ('33333333-0003-4000-8000-000000000001', '33333333-0001-4000-8000-000000000001', '2026-01-10', 0, 1, '22222222-0002-4000-8000-000000000001', '${TS}', '${TS}');
  INSERT INTO kennels (id, code, name, is_active, created_at, updated_at)
  VALUES ('33333333-0008-4000-8000-000000000001', 'K-SYNTH', 'K-SYNTH', 1, '${TS}', '${TS}');
  INSERT INTO dog_kennel_assignments (id, dog_id, kennel_id, assigned_at, assigned_by, created_at, updated_at)
  VALUES ('33333333-0009-4000-8000-000000000001', '33333333-0001-4000-8000-000000000001', '33333333-0008-4000-8000-000000000001', '2026-12-05', '22222222-0002-4000-8000-000000000001', '${TS}', '${TS}');
`

function createBaseDb() {
  const db = createInMemoryDatabase(ALL_MIGRATIONS)
  db.exec(`
    CREATE TABLE IF NOT EXISTS d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE);
    ${ALL_MIGRATIONS.map((m) => `INSERT INTO d1_migrations (name) VALUES ('${m}');`).join('\n')}
  `)
  db.exec(INITIAL_SQL)
  return db
}

describe('Gestión segura de datos demo (status, load, clean)', () => {
  it('valida entorno DEV y rechaza --remote, PRE, PRO y parámetros arbitrarios', () => {
    const cfg = validateWranglerDevConfig(process.cwd())
    assert.equal(cfg.databaseName, 'voluntacaad-dev')
    assert.equal(cfg.binding, 'DB')

    assert.doesNotThrow(() => validateCliArgs(['status']))
    assert.throws(() => validateCliArgs(['load', '--remote']), /prohibido/i)
    assert.throws(() => validateCliArgs(['clean', '--env', 'staging']), /prohibido/i)
    assert.throws(() => validateCliArgs(['status', '--env=production']), /prohibido/i)
    assert.throws(() => validateCliArgs(['load', '--database=voluntacaad-pro']), /prohibido/i)
  })

  it('valida formato del manifiesto y detecta seeds ausentes', () => {
    const valid = buildSyntheticManifest()
    assert.equal(validateManifest(valid).valid, true)

    const badTarget = { ...valid, target_database: 'voluntacaad-pro' }
    assert.equal(validateManifest(badTarget).valid, false)

    const dupId = buildSyntheticManifest()
    dupId.groups.demo_members.users.push('22222222-0001-4000-8000-000000000001')
    assert.equal(validateManifest(dupId).valid, false)

    const missingSeed = checkSeedFiles({ missing: join(process.cwd(), 'no-existe-seed.sql') })
    assert.equal(missingSeed.ok, false)
  })

  it('cubre ciclo completo carga -> dry-run -> limpieza selectiva -> recarga conservando configuración y datos ajenos', () => {
    const db = createBaseDb()
    const manifest = buildSyntheticManifest()

    // 1. Estado A (sin demo)
    assert.equal(computeStatus(db, manifest).classification, 'A')

    // 2. Dry-run de carga no modifica la base
    const dryLoad = executeLoad(db, manifest, [SYNTH_SEED_SQL], { dryRun: true })
    assert.equal(dryLoad.executed, false)
    assert.equal(computeStatus(db, manifest).classification, 'A')

    // 3. Carga real + verificación estado B + idempotencia
    const loaded = executeLoad(db, manifest, [SYNTH_SEED_SQL], { dryRun: false })
    assert.equal(loaded.executed, true)
    assert.equal(loaded.postStatus.classification, 'B')
    const reloadSame = executeLoad(db, manifest, [SYNTH_SEED_SQL], { dryRun: false })
    assert.equal(reloadSame.alreadyLoaded, true)

    // 4. Insertar un registro ajeno independiente (socio real 1001) -> estado D
    db.exec(`
      INSERT INTO members (id, membership_number, first_name, last_name, status, created_at, updated_at)
      VALUES ('99999999-0001-4000-8000-000000000001', 1001, 'Real', 'Ajeno', 'active', '${TS}', '${TS}');
    `)
    assert.equal(computeStatus(db, manifest).classification, 'D')

    // 5. Dry-run de limpieza no elimina nada
    const dryClean = executeClean(db, manifest, { dryRun: true })
    assert.equal(dryClean.executed, false)
    assert.equal(dryClean.totalToDelete, 7)
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM members').get() as { c: number }).c, 2)

    // 6. Limpieza real selectiva conserva configuración inicial (4+2) y registro ajeno
    const cleaned = executeClean(db, manifest, { dryRun: false })
    assert.equal(cleaned.executed, true)
    assert.equal(cleaned.postStatus.classification, 'A')
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM members').get() as { c: number }).c, 1)
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM volunteer_activities').get() as { c: number }).c, 4)
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM membership_fees').get() as { c: number }).c, 2)
    assertIntegrityPragmas(db)

    // 7. Recarga tras limpieza
    const reloaded = executeLoad(db, manifest, [SYNTH_SEED_SQL], { dryRun: false })
    assert.equal(reloaded.executed, true)
    assert.equal(reloaded.postStatus.classification, 'D')
  })

  it('detecta carga parcial (C), colisiones (E) y bloquea limpieza ante dependencias externas o auditoría', () => {
    const db = createBaseDb()
    const manifest = buildSyntheticManifest()

    // Colisión de membership_number reservado 90001 por registro ajeno -> estado E
    db.exec(`
      INSERT INTO members (id, membership_number, first_name, last_name, status, created_at, updated_at)
      VALUES ('88888888-0001-4000-8000-000000000001', 90001, 'Ajeno', 'Colision', 'active', '${TS}', '${TS}');
    `)
    const stCol = computeStatus(db, manifest)
    assert.equal(stCol.classification, 'E')
    assert.throws(() => executeLoad(db, manifest, [SYNTH_SEED_SQL], { dryRun: false }), /Colisiones/i)

    // Base limpia -> carga parcial (solo member sin dog) -> estado C -> bloquea load
    const dbPartial = createBaseDb()
    dbPartial.exec(`
      INSERT INTO members (id, membership_number, first_name, last_name, status, created_at, updated_at)
      VALUES ('22222222-0001-4000-8000-000000000001', 90001, 'Demo', 'Gestor', 'active', '${TS}', '${TS}');
    `)
    assert.equal(computeStatus(dbPartial, manifest).classification, 'C')
    assert.throws(() => executeLoad(dbPartial, manifest, [SYNTH_SEED_SQL], { dryRun: false }), /parcialmente cargada/i)

    // Dependencia externa en audit_logs sobre usuario demo -> bloquea limpieza
    const dbAudit = createBaseDb()
    executeLoad(dbAudit, manifest, [SYNTH_SEED_SQL], { dryRun: false })
    dbAudit.exec(`
      INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, created_at)
      VALUES ('77777777-0001-4000-8000-000000000001', '22222222-0002-4000-8000-000000000001', 'UPDATE', 'dogs', '33333333-0001-4000-8000-000000000001', '${TS}');
    `)
    const plan = planClean(dbAudit, manifest)
    assert.equal(plan.canExecute, false)
    assert.ok(plan.blockers.length >= 1)
    assert.throws(() => executeClean(dbAudit, manifest, { dryRun: false }), /dependencias externas/i)
  })

  it('realiza respaldo consistente y ciclo aislado en un archivo SQLite temporal fuera de backend/.wrangler/state', () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'voluntacaad-demo-iso-'))
    try {
      const dbPath = join(tmpDir, 'isolated.sqlite')
      const backupsDir = join(tmpDir, 'backups')
      const db = new DatabaseSync(dbPath)
      for (const m of ALL_MIGRATIONS) {
        db.exec(readFileSync(join(process.cwd(), 'backend', 'migrations', m), 'utf8'))
      }
      db.exec(`
        CREATE TABLE IF NOT EXISTS d1_migrations (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT UNIQUE);
        ${ALL_MIGRATIONS.map((m) => `INSERT INTO d1_migrations (name) VALUES ('${m}');`).join('\n')}
      `)
      db.exec(INITIAL_SQL)

      const manifest = buildSyntheticManifest()
      executeLoad(db, manifest, [SYNTH_SEED_SQL], { dryRun: false })
      db.close()

      const backup = createConsistentBackup(dbPath, backupsDir, 'isolated')
      const snapDb = new DatabaseSync(backup.snapshotPath, { readOnly: true })
      assert.equal(snapDb.prepare('PRAGMA integrity_check').get()?.integrity_check, 'ok')
      snapDb.close()
    } finally {
      rmSync(tmpDir, { recursive: true, force: true })
    }
  })
})
