import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import {
  assertIntegrityPragmas,
  assertSqliteError,
  createInMemoryDatabase,
  getTableNames,
} from './migration-helper.ts'

const ALL_MIGRATIONS = [
  '0001_members_users.sql',
  '0002_memberships_activities.sql',
  '0003_dogs.sql',
  '0004_dog_health_kennels.sql',
  '0005_audit.sql',
]

const SEED_SQL = readFileSync(
  join(process.cwd(), 'backend', 'seeds', 'initial_configuration.sql'),
  'utf8',
)

const UUID_V4_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
const ISO_UTC_MS_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/

describe('Configuración inicial (backend/seeds/initial_configuration.sql)', () => {
  it('inserta exactamente las 4 actividades y 2 cuotas iniciales con sus atributos exactos', () => {
    const db = createInMemoryDatabase(ALL_MIGRATIONS)
    db.exec(SEED_SQL)

    assert.equal(getTableNames(db).length, 16)

    const activities = db
      .prepare('SELECT * FROM volunteer_activities ORDER BY display_order ASC')
      .all() as Array<{
      id: string
      code: string
      name_es: string
      name_ca: string
      description_es: string
      description_ca: string
      requires_training: number
      requires_accompaniment: number
      has_calendar: number
      is_enabled: number
      display_order: number
      created_at: string
      updated_at: string
    }>

    assert.equal(activities.length, 4)
    assert.deepEqual(
      activities.map((a) => a.code),
      ['DOG_WALKING', 'CAT_VISITS', 'EVENTS', 'SOCIAL_MEDIA'],
    )

    for (const act of activities) {
      assert.match(act.id, UUID_V4_RE)
      assert.match(act.created_at, ISO_UTC_MS_RE)
      assert.equal(act.updated_at, act.created_at)
      assert.ok(act.name_es.length > 0)
      assert.ok(act.name_ca.length > 0)
      assert.ok(act.description_es.length > 0)
      assert.ok(act.description_ca.length > 0)
      assert.equal(act.is_enabled, 1)
    }

    assert.deepEqual(
      activities.map((a) => ({
        code: a.code,
        requires_training: a.requires_training,
        requires_accompaniment: a.requires_accompaniment,
        has_calendar: a.has_calendar,
        display_order: a.display_order,
      })),
      [
        {
          code: 'DOG_WALKING',
          requires_training: 1,
          requires_accompaniment: 1,
          has_calendar: 1,
          display_order: 10,
        },
        {
          code: 'CAT_VISITS',
          requires_training: 1,
          requires_accompaniment: 0,
          has_calendar: 1,
          display_order: 20,
        },
        {
          code: 'EVENTS',
          requires_training: 0,
          requires_accompaniment: 0,
          has_calendar: 0,
          display_order: 30,
        },
        {
          code: 'SOCIAL_MEDIA',
          requires_training: 0,
          requires_accompaniment: 0,
          has_calendar: 0,
          display_order: 40,
        },
      ],
    )

    const fees = db
      .prepare('SELECT * FROM membership_fees ORDER BY year ASC')
      .all() as Array<{
      year: number
      amount_cents: number
      valid_from: string
      valid_until: string
      renewal_deadline: string
      created_by: string | null
      created_at: string
      updated_at: string
    }>

    assert.equal(fees.length, 2)
    for (const fee of fees) {
      assert.match(fee.created_at, ISO_UTC_MS_RE)
      assert.equal(fee.updated_at, fee.created_at)
    }
    assert.deepEqual(
      fees.map((f) => ({
        year: f.year,
        amount_cents: f.amount_cents,
        valid_from: f.valid_from,
        valid_until: f.valid_until,
        renewal_deadline: f.renewal_deadline,
        created_by: f.created_by,
      })),
      [
        {
          year: 2026,
          amount_cents: 1500,
          valid_from: '2026-01-01',
          valid_until: '2026-12-31',
          renewal_deadline: '2026-01-31',
          created_by: null,
        },
        {
          year: 2027,
          amount_cents: 2000,
          valid_from: '2027-01-01',
          valid_until: '2027-12-31',
          renewal_deadline: '2027-01-31',
          created_by: null,
        },
      ],
    )

    assertIntegrityPragmas(db)
  })

  it('es idempotente y no sobrescribe ni oculta conflictos inesperados', async () => {
    const db = createInMemoryDatabase(ALL_MIGRATIONS)
    db.exec(SEED_SQL)

    const beforeActivities = db
      .prepare('SELECT id, code, created_at, updated_at FROM volunteer_activities ORDER BY display_order')
      .all()
    const beforeFees = db
      .prepare('SELECT year, created_at, updated_at FROM membership_fees ORDER BY year')
      .all()

    // Esperar >10 ms para detectar cualquier actualización accidental de strftime('%f', 'now')
    await new Promise((resolve) => setTimeout(resolve, 25))

    // Segunda ejecución
    db.exec(SEED_SQL)

    assert.deepEqual(
      db
        .prepare('SELECT id, code, created_at, updated_at FROM volunteer_activities ORDER BY display_order')
        .all(),
      beforeActivities,
    )
    assert.deepEqual(
      db
        .prepare('SELECT year, created_at, updated_at FROM membership_fees ORDER BY year')
        .all(),
      beforeFees,
    )

    // Modificar temporalmente una actividad (desactivar y cambiar nombre) y una cuota
    db.prepare(
      `UPDATE volunteer_activities SET is_enabled = 0, name_es = 'Ferias modificadas' WHERE code = 'EVENTS'`,
    ).run()
    db.prepare(`UPDATE membership_fees SET amount_cents = 1800 WHERE year = 2026`).run()

    db.exec(SEED_SQL)

    const events = db
      .prepare(`SELECT is_enabled, name_es FROM volunteer_activities WHERE code = 'EVENTS'`)
      .get() as { is_enabled: number; name_es: string }
    assert.equal(events.is_enabled, 0)
    assert.equal(events.name_es, 'Ferias modificadas')

    const fee2026 = db
      .prepare('SELECT amount_cents FROM membership_fees WHERE year = 2026')
      .get() as { amount_cents: number }
    assert.equal(fee2026.amount_cents, 1800)

    // Conflicto inesperado de UUID con código diferente debe lanzar error
    const dbConflict = createInMemoryDatabase(ALL_MIGRATIONS)
    dbConflict
      .prepare(
        `INSERT INTO volunteer_activities (
          id, code, name_es, name_ca, description_es, description_ca,
          requires_training, requires_accompaniment, has_calendar, is_enabled, display_order, created_at, updated_at
        ) VALUES ('11111111-1111-4111-8111-111111111101', 'CUSTOM_OTHER', 'Otra', 'Altra', 'D', 'D', 0, 0, 0, 1, 99, '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z')`,
      )
      .run()

    assertSqliteError(() => dbConflict.exec(SEED_SQL), /UNIQUE constraint failed/)

    assertIntegrityPragmas(db)
  })

  it('mantiene aisladas y vacías las 14 tablas restantes', () => {
    const db = createInMemoryDatabase(ALL_MIGRATIONS)
    db.exec(SEED_SQL)

    const emptyTables = [
      'members',
      'users',
      'membership_payments',
      'member_activities',
      'gpp_licenses',
      'dogs',
      'dog_references',
      'dog_stays',
      'dog_status_history',
      'dog_pathologies',
      'dog_restrictions',
      'kennels',
      'dog_kennel_assignments',
      'audit_logs',
    ]

    for (const table of emptyTables) {
      const row = db.prepare(`SELECT COUNT(*) AS count FROM ${table}`).get() as {
        count: number
      }
      assert.equal(row.count, 0, `La tabla ${table} debería tener 0 registros`)
    }

    assertIntegrityPragmas(db)
  })
})
