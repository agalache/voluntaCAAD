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

const REF_DATE = '2026-12-05'

function createSeededDemoDb() {
  const db = createInMemoryDatabase(ALL_MIGRATIONS)
  db.exec(INITIAL_SEED_SQL)
  db.exec(DEMO_MEMBERS_SQL)
  return db
}

describe('Seed ficticio de socios (backend/seeds/dev/001_demo_members.sql)', () => {
  it('verifica estructura, 20 socios/usuarios, roles, preferencias, pagos y licencias GPP', () => {
    const db = createSeededDemoDb()

    const counts = {
      members: (db.prepare('SELECT COUNT(*) AS c FROM members').get() as { c: number }).c,
      users: (db.prepare('SELECT COUNT(*) AS c FROM users').get() as { c: number }).c,
      managers: (
        db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'manager'").get() as {
          c: number
        }
      ).c,
      regularMembers: (
        db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'member'").get() as {
          c: number
        }
      ).c,
      activities: (
        db.prepare('SELECT COUNT(*) AS c FROM volunteer_activities').get() as { c: number }
      ).c,
      fees: (db.prepare('SELECT COUNT(*) AS c FROM membership_fees').get() as { c: number }).c,
      dogs: (db.prepare('SELECT COUNT(*) AS c FROM dogs').get() as { c: number }).c,
    }

    assert.deepEqual(counts, {
      members: 20,
      users: 20,
      managers: 3,
      regularMembers: 17,
      activities: 4,
      fees: 2,
      dogs: 0,
    })

    // Todos los correos bajo @example.com y google_sub NULL; sin DNI ni teléfonos
    const users = db
      .prepare('SELECT email, google_sub, preferred_language, senior_mode FROM users')
      .all() as Array<{
      email: string
      google_sub: string | null
      preferred_language: string
      senior_mode: number
    }>
    for (const u of users) {
      assert.match(u.email, /@example\.com$/)
      assert.equal(u.google_sub, null)
    }

    assert.ok(users.some((u) => u.preferred_language === 'ca'))
    assert.ok(users.some((u) => u.preferred_language === 'es'))
    assert.ok(users.some((u) => u.senior_mode === 1))
    assert.ok(users.some((u) => u.senior_mode === 0))

    const incompleteMembers = (
      db
        .prepare('SELECT COUNT(*) AS c FROM members WHERE birth_date IS NULL OR postal_code IS NULL')
        .get() as { c: number }
    ).c
    assert.ok(incompleteMembers >= 2)

    const personalCheck = db
      .prepare(
        'SELECT COUNT(*) AS c FROM members WHERE identity_document IS NOT NULL OR phone IS NOT NULL',
      )
      .get() as { c: number }
    assert.equal(personalCheck.c, 0)

    // Escenarios de actividades (M01..M20)
    const m17Acts = (
      db
        .prepare(
          `SELECT COUNT(*) AS c FROM member_activities
           WHERE member_id = '22222222-0001-4000-8000-000000000017' AND status = 'enabled'`,
        )
        .get() as { c: number }
    ).c
    assert.equal(m17Acts, 4)

    const m18DogWalk = db
      .prepare(
        `SELECT status, experience_level FROM member_activities
         WHERE member_id = '22222222-0001-4000-8000-000000000018'`,
      )
      .get() as { status: string; experience_level: string }
    assert.equal(m18DogWalk.status, 'enabled')
    assert.equal(m18DogWalk.experience_level, 'intermediate')

    const m20 = db
      .prepare(
        `SELECT m.status AS m_status, m.left_at, u.status AS u_status, ma.status AS ma_status, ma.training_completed_at, ma.accompaniment_completed_at
         FROM members m
         JOIN users u ON u.member_id = m.id
         JOIN member_activities ma ON ma.member_id = m.id
         WHERE m.id = '22222222-0001-4000-8000-000000000020'`,
      )
      .get() as {
      m_status: string
      left_at: string | null
      u_status: string
      ma_status: string
      training_completed_at: string | null
      accompaniment_completed_at: string | null
    }
    assert.equal(m20.m_status, 'inactive')
    assert.ok(m20.left_at)
    assert.equal(m20.u_status, 'disabled')
    assert.equal(m20.ma_status, 'ended')
    assert.ok(m20.training_completed_at)
    assert.ok(m20.accompaniment_completed_at)

    // Pagos: exacto, donación, pendiente, anulado, M18 sin confirmado 2026, M19 bloqueado con pago confirmado, 2027 anticipado
    const m18Confirmed = (
      db
        .prepare(
          `SELECT COUNT(*) AS c FROM membership_payments
           WHERE member_id = '22222222-0001-4000-8000-000000000018' AND year = 2026 AND status = 'confirmed'`,
        )
        .get() as { c: number }
    ).c
    assert.equal(m18Confirmed, 0)

    const m19State = db
      .prepare(
        `SELECT u.status AS u_status,
          (SELECT COUNT(*) FROM membership_payments p WHERE p.member_id = u.member_id AND p.year = 2026 AND p.status = 'confirmed') AS paid_2026
         FROM users u WHERE u.member_id = '22222222-0001-4000-8000-000000000019'`,
      )
      .get() as { u_status: string; paid_2026: number }
    assert.equal(m19State.u_status, 'blocked')
    assert.equal(m19State.paid_2026, 1)

    const payStatuses = (
      db
        .prepare('SELECT DISTINCT status FROM membership_payments ORDER BY status')
        .all() as Array<{ status: string }>
    ).map((r) => r.status)
    assert.deepEqual(payStatuses, ['cancelled', 'confirmed', 'pending'])

    const early2027 = (
      db
        .prepare("SELECT COUNT(*) AS c FROM membership_payments WHERE year = 2027 AND status = 'confirmed'")
        .get() as { c: number }
    ).c
    assert.equal(early2027, 1)

    // Licencias GPP respecto a fecha de referencia 2026-12-05
    const validGppOnRefDate = (
      db
        .prepare(
          `SELECT COUNT(*) AS c FROM gpp_licenses
           WHERE validation_status = 'valid' AND caad_authorized = 1 AND expires_at >= ?`,
        )
        .get(REF_DATE) as { c: number }
    ).c
    assert.equal(validGppOnRefDate, 1)

    const expiredGppOnRefDate = (
      db
        .prepare(
          `SELECT COUNT(*) AS c FROM gpp_licenses
           WHERE validation_status = 'valid' AND caad_authorized = 1 AND expires_at < ?`,
        )
        .get(REF_DATE) as { c: number }
    ).c
    assert.equal(expiredGppOnRefDate, 1)

    const noCaadGpp = (
      db
        .prepare(
          `SELECT COUNT(*) AS c FROM gpp_licenses
           WHERE validation_status = 'valid' AND caad_authorized = 0 AND expires_at >= ?`,
        )
        .get(REF_DATE) as { c: number }
    ).c
    assert.equal(noCaadGpp, 1)

    assertIntegrityPragmas(db)
  })

  it('es idempotente y detecta colisiones con registros ajenos', () => {
    const db = createSeededDemoDb()

    const beforeMembers = db.prepare('SELECT * FROM members ORDER BY membership_number').all()
    const beforeUsers = db.prepare('SELECT * FROM users ORDER BY id').all()
    const beforePayments = db.prepare('SELECT * FROM membership_payments ORDER BY id').all()
    const beforeActivities = db.prepare('SELECT * FROM volunteer_activities ORDER BY code').all()

    // Segunda ejecución
    db.exec(DEMO_MEMBERS_SQL)

    assert.deepEqual(db.prepare('SELECT * FROM members ORDER BY membership_number').all(), beforeMembers)
    assert.deepEqual(db.prepare('SELECT * FROM users ORDER BY id').all(), beforeUsers)
    assert.deepEqual(db.prepare('SELECT * FROM membership_payments ORDER BY id').all(), beforePayments)
    assert.deepEqual(db.prepare('SELECT * FROM volunteer_activities ORDER BY code').all(), beforeActivities)

    // Colisión inesperada con número de socio ajeno debe fallar (no quedar oculta)
    const dbCol = createInMemoryDatabase(ALL_MIGRATIONS)
    dbCol.exec(INITIAL_SEED_SQL)
    dbCol
      .prepare(
        `INSERT INTO members (id, membership_number, first_name, last_name, status, created_at, updated_at)
         VALUES ('other-id', 90001, 'Ajeno', 'Socio', 'active', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z')`,
      )
      .run()

    assertSqliteError(() => dbCol.exec(DEMO_MEMBERS_SQL), /UNIQUE constraint failed/)
  })

  it('cubre escenarios aislados adicionales de usuarios y actividades', () => {
    const db = createInMemoryDatabase(ALL_MIGRATIONS)
    db.exec(INITIAL_SEED_SQL)

    const now = '2026-12-05T10:00:00Z'

    // Socio sin cuenta y socio con cuenta pending + posterior vinculación de google_sub
    db.prepare(
      `INSERT INTO members (id, membership_number, first_name, last_name, status, created_at, updated_at)
       VALUES ('iso-m1', 1, 'Sin', 'Cuenta', 'active', ?, ?),
              ('iso-m2', 2, 'Cuenta', 'Pendiente', 'active', ?, ?)`,
    ).run(now, now, now, now)

    db.prepare(
      `INSERT INTO users (id, member_id, email, google_sub, role, status, created_at, updated_at)
       VALUES ('iso-u2', 'iso-m2', 'pendiente@example.com', NULL, 'manager', 'pending', ?, ?)`,
    ).run(now, now)

    db.prepare(
      `UPDATE users SET google_sub = 'demo-sub-isolated', status = 'active' WHERE id = 'iso-u2'`,
    ).run()

    // Actividades: suspendida, pendiente aprobación, formación histórica anterior a assigned_at y sin experiencia
    db.prepare(
      `INSERT INTO member_activities (
        id, member_id, activity_id, status, assigned_at, assigned_by,
        training_completed_at, training_validated_by, suspended_at, suspension_reason, created_at, updated_at
      ) VALUES
        ('iso-ma1', 'iso-m1', '11111111-1111-4111-8111-111111111101', 'suspended', '2026-01-01T10:00:00Z', 'iso-u2', '2024-05-01T10:00:00Z', 'iso-u2', '2026-06-01T10:00:00Z', 'Pausa temporal', ?, ?),
        ('iso-ma2', 'iso-m1', '11111111-1111-4111-8111-111111111103', 'pending_approval', '2026-02-01T10:00:00Z', 'iso-u2', NULL, NULL, NULL, NULL, ?, ?)`,
    ).run(now, now, now, now)

    assertIntegrityPragmas(db)
  })
})
