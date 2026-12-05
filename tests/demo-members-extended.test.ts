import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import {
  assertIntegrityPragmas,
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

const DEMO_MEMBERS_EXT_SQL = readFileSync(
  join(process.cwd(), 'backend', 'seeds', 'dev', '003_demo_members_extended.sql'),
  'utf8',
)

const REF_DATE = '2026-12-05'

function createExtendedDemoDb() {
  const db = createInMemoryDatabase(ALL_MIGRATIONS)
  db.exec(INITIAL_SEED_SQL)
  db.exec(DEMO_MEMBERS_SQL)
  db.exec(DEMO_MEMBERS_EXT_SQL)
  return db
}

describe('Seed ampliado de socios (backend/seeds/dev/003_demo_members_extended.sql)', () => {
  it('verifica 80 socios, 80 usuarios, roles, actividades, experiencias, 35 licencias GPP, 82 pagos y privacidad', () => {
    const db = createExtendedDemoDb()
    assertIntegrityPragmas(db)

    // Totales y roles
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM members').get() as { c: number }).c, 80)
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM users').get() as { c: number }).c, 80)
    assert.equal((db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'manager'").get() as { c: number }).c, 3)
    assert.equal((db.prepare("SELECT COUNT(*) AS c FROM users WHERE role = 'member'").get() as { c: number }).c, 77)
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM members WHERE membership_number BETWEEN 90001 AND 90020').get() as { c: number }).c, 20)
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM members WHERE membership_number BETWEEN 90021 AND 90080').get() as { c: number }).c, 60)

    // Privacidad y datos ficticios
    assert.equal((db.prepare("SELECT COUNT(*) AS c FROM users WHERE email NOT LIKE '%@example.com'").get() as { c: number }).c, 0)
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM users WHERE google_sub IS NOT NULL').get() as { c: number }).c, 0)
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM members WHERE identity_document IS NOT NULL OR phone IS NOT NULL').get() as { c: number }).c, 0)

    // Experiencia en los 55 nuevos paseadores (M21..M75)
    const newWalkersExp = db.prepare(`
      SELECT ma.experience_level, COUNT(*) AS c
      FROM member_activities ma
      JOIN members m ON m.id = ma.member_id
      JOIN volunteer_activities va ON va.id = ma.activity_id
      WHERE m.membership_number BETWEEN 90021 AND 90080
        AND va.code = 'DOG_WALKING'
        AND ma.status = 'enabled'
        AND ma.training_completed_at IS NOT NULL
        AND ma.accompaniment_completed_at IS NOT NULL
      GROUP BY ma.experience_level
    `).all() as Array<{ experience_level: string; c: number }>

    const expMap = Object.fromEntries(newWalkersExp.map((r) => [r.experience_level, r.c]))
    assert.equal(expMap.initial, 18)
    assert.equal(expMap.intermediate, 22)
    assert.equal(expMap.advanced, 15)

    // Actividades totales (20 originales + 60 principales + 18 complementarias = 98)
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM member_activities').get() as { c: number }).c, 98)
    assert.equal(
      (db.prepare(`
        SELECT COUNT(*) AS c FROM member_activities ma
        JOIN members m ON m.id = ma.member_id
        JOIN volunteer_activities va ON va.id = ma.activity_id
        WHERE m.membership_number BETWEEN 90021 AND 90080 AND va.code = 'CAT_VISITS' AND ma.status = 'enabled'
      `).get() as { c: number }).c,
      13, // 5 principales + 8 complementarias
    )
    assert.equal(
      (db.prepare(`
        SELECT COUNT(*) AS c FROM member_activities ma
        JOIN members m ON m.id = ma.member_id
        JOIN volunteer_activities va ON va.id = ma.activity_id
        WHERE m.membership_number BETWEEN 90021 AND 90080 AND va.code = 'EVENTS' AND ma.status = 'enabled'
      `).get() as { c: number }).c,
      6,
    )
    assert.equal(
      (db.prepare(`
        SELECT COUNT(*) AS c FROM member_activities ma
        JOIN members m ON m.id = ma.member_id
        JOIN volunteer_activities va ON va.id = ma.activity_id
        WHERE m.membership_number BETWEEN 90021 AND 90080 AND va.code = 'SOCIAL_MEDIA' AND ma.status = 'enabled'
      `).get() as { c: number }).c,
      4,
    )

    // Licencias GPP: 35 totales (5 originales + 30 nuevas válidas y autorizadas CAAD)
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM gpp_licenses').get() as { c: number }).c, 35)
    const newValidGpp = (
      db.prepare(`
        SELECT COUNT(*) AS c FROM gpp_licenses g
        JOIN members m ON m.id = g.member_id
        WHERE m.membership_number BETWEEN 90021 AND 90080
          AND g.validation_status = 'valid'
          AND g.caad_authorized = 1
          AND g.expires_at >= ?
      `).get(REF_DATE) as { c: number }
    ).c
    assert.equal(newValidGpp, 30)

    // Paseadores efectivamente habilitados para GPP a 2026-12-05: 31 (M08 + M46..M75)
    const enabledGppWalkers = (
      db.prepare(`
        SELECT COUNT(DISTINCT m.id) AS c
        FROM members m
        JOIN users u ON u.member_id = m.id
        JOIN membership_payments mp ON mp.member_id = m.id AND mp.year = 2026 AND mp.status = 'confirmed'
        JOIN member_activities ma ON ma.member_id = m.id AND ma.status = 'enabled'
        JOIN volunteer_activities va ON va.id = ma.activity_id AND va.code = 'DOG_WALKING'
        JOIN gpp_licenses g ON g.member_id = m.id
        WHERE m.status = 'active'
          AND u.status = 'active'
          AND g.validation_status = 'valid'
          AND g.caad_authorized = 1
          AND g.expires_at >= ?
      `).get(REF_DATE) as { c: number }
    ).c
    assert.equal(enabledGppWalkers, 31)

    // Pagos: 82 totales (22 originales + 60 confirmados de 2026)
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM membership_payments').get() as { c: number }).c, 82)
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM membership_payments WHERE total_amount_cents != fee_amount_cents + donation_amount_cents').get() as { c: number }).c, 0)

    // Preferencias lingüísticas y modo sénior
    const caCount = (db.prepare("SELECT COUNT(*) AS c FROM users WHERE preferred_language = 'ca'").get() as { c: number }).c
    const esCount = (db.prepare("SELECT COUNT(*) AS c FROM users WHERE preferred_language = 'es'").get() as { c: number }).c
    const seniorOn = (db.prepare('SELECT COUNT(*) AS c FROM users WHERE senior_mode = 1').get() as { c: number }).c
    assert.equal(caCount + esCount, 80)
    assert.ok(caCount > esCount)
    assert.ok(seniorOn > 0 && seniorOn < 80)

    // Escenarios negativos originales intactos (M18 impago, M19 bloqueado, M20 inactivo/disabled)
    assert.equal((db.prepare("SELECT status FROM membership_payments WHERE payment_reference = 'DEMO-TRF-2026-M18-P'").get() as { status: string }).status, 'pending')
    assert.equal((db.prepare("SELECT u.status FROM users u JOIN members m ON m.id = u.member_id WHERE m.membership_number = 90019").get() as { status: string }).status, 'blocked')
    assert.equal((db.prepare("SELECT status FROM members WHERE membership_number = 90020").get() as { status: string }).status, 'inactive')
  })

  it('es idempotente y mantiene inalterada la configuración inicial y los 20 perfiles originales', () => {
    const db = createExtendedDemoDb()
    db.exec(DEMO_MEMBERS_EXT_SQL)
    assertIntegrityPragmas(db)

    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM members').get() as { c: number }).c, 80)
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM users').get() as { c: number }).c, 80)
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM membership_payments').get() as { c: number }).c, 82)
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM member_activities').get() as { c: number }).c, 98)
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM gpp_licenses').get() as { c: number }).c, 35)
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM volunteer_activities').get() as { c: number }).c, 4)
    assert.equal((db.prepare('SELECT COUNT(*) AS c FROM membership_fees').get() as { c: number }).c, 2)
  })
})
