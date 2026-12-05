import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  assertIntegrityPragmas,
  assertSqliteError,
  createInMemoryDatabase,
  getTableNames,
} from './migration-helper.ts'

const NOW = '2026-01-01T00:00:00Z'

const ALL_MIGRATIONS = [
  '0001_members_users.sql',
  '0002_memberships_activities.sql',
  '0003_dogs.sql',
  '0004_dog_health_kennels.sql',
  '0005_audit.sql',
]

function setupBase0005() {
  const db = createInMemoryDatabase(ALL_MIGRATIONS)

  db.prepare(
    `INSERT INTO members (id, membership_number, first_name, last_name, status, created_at, updated_at)
     VALUES ('m-mgr', 1, 'Clara', 'Soler', 'active', ?, ?)`,
  ).run(NOW, NOW)

  db.prepare(
    `INSERT INTO users (id, member_id, email, role, status, created_at, updated_at)
     VALUES ('u-mgr', 'm-mgr', 'clara@example.com', 'manager', 'active', ?, ?)`,
  ).run(NOW, NOW)

  return db
}

describe('Migración 0005_audit.sql', () => {
  it('verifica las 16 tablas funcionales, estructura de audit_logs e índices previstos', () => {
    const db = createInMemoryDatabase(ALL_MIGRATIONS)

    assert.deepEqual(getTableNames(db), [
      'audit_logs',
      'dog_kennel_assignments',
      'dog_pathologies',
      'dog_references',
      'dog_restrictions',
      'dog_status_history',
      'dog_stays',
      'dogs',
      'gpp_licenses',
      'kennels',
      'member_activities',
      'members',
      'membership_fees',
      'membership_payments',
      'users',
      'volunteer_activities',
    ])

    const cols = (
      db.prepare('PRAGMA table_info(audit_logs);').all() as Array<{ name: string }>
    ).map((c) => c.name)

    assert.deepEqual(cols, [
      'id',
      'user_id',
      'action',
      'entity_type',
      'entity_id',
      'previous_values',
      'new_values',
      'description',
      'created_at',
    ])
    assert.equal(cols.includes('updated_at'), false)
    for (const forbidden of ['password', 'token', 'secret', 'cookie']) {
      assert.equal(cols.includes(forbidden), false)
    }

    const indices = (
      db.prepare('PRAGMA index_list(audit_logs);').all() as Array<{ name: string }>
    ).map((i) => i.name)
    for (const expectedIdx of [
      'idx_audit_logs_entity',
      'idx_audit_logs_user',
      'idx_audit_logs_created_at',
      'idx_audit_logs_action_created',
    ]) {
      assert.ok(indices.includes(expectedIdx), `Falta el índice ${expectedIdx}`)
    }

    assertIntegrityPragmas(db)
  })

  it('supera todas las pruebas positivas de auditoría y consultas cronológicas', () => {
    const db = setupBase0005()

    const insertAudit = db.prepare(
      `INSERT INTO audit_logs (
        id, user_id, action, entity_type, entity_id, previous_values, new_values, description, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )

    // Acción de usuario existente (creación con previous_values NULL)
    insertAudit.run(
      'aud-1',
      'u-mgr',
      'member.created',
      'members',
      'm-mgr',
      null,
      '{"status":"active"}',
      'Alta de socio',
      '2026-01-01T10:00:00Z',
    )

    // Acción del sistema con user_id NULL y entity_id textual (año de cuota)
    insertAudit.run(
      'aud-2',
      null,
      'membership_fee.initialized',
      'membership_fees',
      '2026',
      null,
      '{"amount_cents":1500}',
      null,
      '2026-01-01T00:00:00Z',
    )

    // Modificación sobre perro (polimórfica sin exigir FK física previa)
    insertAudit.run(
      'aud-3',
      'u-mgr',
      'dog.walking_difficulty_updated',
      'dogs',
      'dog-1',
      '{"walking_difficulty":"easy"}',
      '{"walking_difficulty":"moderate"}',
      'Cambio de dificultad',
      '2026-01-02T12:00:00Z',
    )

    // Segunda acción sobre el mismo perro sin valores previos ni nuevos
    insertAudit.run(
      'aud-4',
      'u-mgr',
      'dog.reviewed',
      'dogs',
      'dog-1',
      null,
      null,
      'Revisión manual',
      '2026-01-03T12:00:00Z',
    )

    // Consulta cronológica del histórico de una entidad
    const dogHistory = db
      .prepare(
        `SELECT id FROM audit_logs
         WHERE entity_type = 'dogs' AND entity_id = 'dog-1'
         ORDER BY created_at DESC`,
      )
      .all() as Array<{ id: string }>
    assert.deepEqual(
      dogHistory.map((r) => r.id),
      ['aud-4', 'aud-3'],
    )

    // Consulta de acciones realizadas por un usuario
    const userActions = db
      .prepare(
        `SELECT id FROM audit_logs
         WHERE user_id = 'u-mgr'
         ORDER BY created_at ASC`,
      )
      .all() as Array<{ id: string }>
    assert.deepEqual(
      userActions.map((r) => r.id),
      ['aud-1', 'aud-3', 'aud-4'],
    )

    assertIntegrityPragmas(db)
  })

  it('rechaza valores inválidos e integridad en audit_logs (pruebas negativas)', () => {
    const db = setupBase0005()

    db.prepare(
      `INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, created_at)
       VALUES ('aud-1', 'u-mgr', 'user.created', 'users', 'u-mgr', ?)`,
    ).run(NOW)

    // UUID duplicado
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, created_at)
             VALUES ('aud-1', 'u-mgr', 'user.updated', 'users', 'u-mgr', ?)`,
          )
          .run(NOW),
      /UNIQUE constraint failed/,
    )

    // user_id inexistente
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO audit_logs (id, user_id, action, entity_type, entity_id, created_at)
             VALUES ('aud-no-usr', 'u-none', 'user.updated', 'users', 'u-mgr', ?)`,
          )
          .run(NOW),
      /FOREIGN KEY constraint failed/,
    )

    // action NULL y action vacío
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO audit_logs (id, action, entity_type, entity_id, created_at)
             VALUES ('aud-act-null', NULL, 'users', 'u-mgr', ?)`,
          )
          .run(NOW),
      /NOT NULL constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO audit_logs (id, action, entity_type, entity_id, created_at)
             VALUES ('aud-act-empty', '   ', 'users', 'u-mgr', ?)`,
          )
          .run(NOW),
      /CHECK constraint failed/,
    )

    // entity_type NULL y vacío
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO audit_logs (id, action, entity_type, entity_id, created_at)
             VALUES ('aud-et-null', 'user.updated', NULL, 'u-mgr', ?)`,
          )
          .run(NOW),
      /NOT NULL constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO audit_logs (id, action, entity_type, entity_id, created_at)
             VALUES ('aud-et-empty', 'user.updated', '  ', 'u-mgr', ?)`,
          )
          .run(NOW),
      /CHECK constraint failed/,
    )

    // entity_id NULL y vacío
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO audit_logs (id, action, entity_type, entity_id, created_at)
             VALUES ('aud-eid-null', 'user.updated', 'users', NULL, ?)`,
          )
          .run(NOW),
      /NOT NULL constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO audit_logs (id, action, entity_type, entity_id, created_at)
             VALUES ('aud-eid-empty', 'user.updated', 'users', '  ', ?)`,
          )
          .run(NOW),
      /CHECK constraint failed/,
    )

    // previous_values y new_values con JSON inválido
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO audit_logs (id, action, entity_type, entity_id, previous_values, created_at)
             VALUES ('aud-bad-prev', 'user.updated', 'users', 'u-mgr', '{bad json', ?)`,
          )
          .run(NOW),
      /CHECK constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO audit_logs (id, action, entity_type, entity_id, new_values, created_at)
             VALUES ('aud-bad-new', 'user.updated', 'users', 'u-mgr', '{bad json', ?)`,
          )
          .run(NOW),
      /CHECK constraint failed/,
    )

    // created_at NULL
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO audit_logs (id, action, entity_type, entity_id, created_at)
             VALUES ('aud-cat-null', 'user.updated', 'users', 'u-mgr', NULL)`,
          )
          .run(),
      /NOT NULL constraint failed/,
    )

    // Eliminación de usuario referenciado por auditoría
    assertSqliteError(
      () => db.prepare('DELETE FROM users WHERE id = ?').run('u-mgr'),
      /FOREIGN KEY constraint failed/,
    )

    assertIntegrityPragmas(db)
  })
})
