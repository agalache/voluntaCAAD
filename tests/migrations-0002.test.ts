import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  assertIntegrityPragmas,
  assertSqliteError,
  createInMemoryDatabase,
  getTableNames,
} from './migration-helper.ts'

const NOW = '2026-01-01T00:00:00Z'

function setupBase0002() {
  const db = createInMemoryDatabase([
    '0001_members_users.sql',
    '0002_memberships_activities.sql',
  ])

  db.prepare(
    `INSERT INTO members (id, membership_number, first_name, last_name, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'active', ?, ?)`,
  ).run('m-mgr', 1, 'Clara', 'Soler', NOW, NOW)

  db.prepare(
    `INSERT INTO members (id, membership_number, first_name, last_name, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'active', ?, ?)`,
  ).run('m-vol', 2, 'Laura', 'Martí', NOW, NOW)

  db.prepare(
    `INSERT INTO users (id, member_id, email, google_sub, role, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'manager', 'active', ?, ?)`,
  ).run('u-mgr', 'm-mgr', 'clara@example.com', 'sub-mgr', NOW, NOW)

  db.prepare(
    `INSERT INTO membership_fees (year, amount_cents, valid_from, valid_until, renewal_deadline, created_by, created_at, updated_at)
     VALUES (2026, 1500, '2026-01-01', '2026-12-31', '2026-01-31', NULL, ?, ?)`,
  ).run(NOW, NOW)

  db.prepare(
    `INSERT INTO volunteer_activities (
      id, code, name_es, name_ca, description_es, description_ca,
      requires_training, requires_accompaniment, has_calendar, is_enabled, display_order, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, 1, 1, 1, 1, 1, ?, ?)`,
  ).run(
    'act-walk',
    'DOG_WALKING',
    'Paseador de perros',
    'Passejador de gossos',
    'Paseo de perros',
    'Passeig de gossos',
    NOW,
    NOW,
  )

  return db
}

describe('Migración 0002_memberships_activities.sql', () => {
  it('crea exclusivamente las 7 tablas de 0001 y 0002 y supera pruebas positivas', () => {
    const db = createInMemoryDatabase([
      '0001_members_users.sql',
      '0002_memberships_activities.sql',
    ])

    assert.deepEqual(getTableNames(db), [
      'gpp_licenses',
      'member_activities',
      'members',
      'membership_fees',
      'membership_payments',
      'users',
      'volunteer_activities',
    ])

    db.prepare(
      `INSERT INTO members (id, membership_number, first_name, last_name, status, created_at, updated_at)
       VALUES ('m-mgr', 1, 'Clara', 'Soler', 'active', ?, ?)`,
    ).run(NOW, NOW)
    db.prepare(
      `INSERT INTO members (id, membership_number, first_name, last_name, status, created_at, updated_at)
       VALUES ('m-vol', 2, 'Laura', 'Martí', 'active', ?, ?)`,
    ).run(NOW, NOW)
    db.prepare(
      `INSERT INTO users (id, member_id, email, role, status, created_at, updated_at)
       VALUES ('u-mgr', 'm-mgr', 'clara@example.com', 'manager', 'active', ?, ?)`,
    ).run(NOW, NOW)

    // Cuota inicial sin created_by, cuota anterior a 2020 y cuota asociada a gestor
    db.prepare(
      `INSERT INTO membership_fees (year, amount_cents, valid_from, valid_until, renewal_deadline, created_by, created_at, updated_at)
       VALUES (2018, 1200, '2018-01-01', '2018-12-31', '2018-01-31', NULL, ?, ?)`,
    ).run(NOW, NOW)
    db.prepare(
      `INSERT INTO membership_fees (year, amount_cents, valid_from, valid_until, renewal_deadline, created_by, created_at, updated_at)
       VALUES (2026, 1500, '2026-01-01', '2026-12-31', '2026-01-31', NULL, ?, ?)`,
    ).run(NOW, NOW)
    db.prepare(
      `INSERT INTO membership_fees (year, amount_cents, valid_from, valid_until, renewal_deadline, created_by, created_at, updated_at)
       VALUES (2027, 2000, '2027-01-01', '2027-12-31', '2027-01-31', 'u-mgr', ?, ?)`,
    ).run(NOW, NOW)

    // Pagos: exacto, superior, parcial, varios en mismo año y anulado
    const insertPay = db.prepare(
      `INSERT INTO membership_payments (
        id, member_id, year, total_amount_cents, fee_amount_cents, donation_amount_cents,
        paid_at, status, registered_by, created_at, updated_at
      ) VALUES (?, 'm-vol', 2026, ?, ?, ?, '2026-01-10', ?, 'u-mgr', ?, ?)`,
    )
    insertPay.run('pay-1', 1500, 1500, 0, 'confirmed', NOW, NOW)
    insertPay.run('pay-2', 5000, 1500, 3500, 'confirmed', NOW, NOW)
    insertPay.run('pay-3', 500, 500, 0, 'pending', NOW, NOW)
    insertPay.run('pay-4', 1500, 1500, 0, 'cancelled', NOW, NOW)

    // Cuatro actividades ficticias/temporales
    const insertAct = db.prepare(
      `INSERT INTO volunteer_activities (
        id, code, name_es, name_ca, description_es, description_ca,
        requires_training, requires_accompaniment, has_calendar, is_enabled, display_order, created_at, updated_at
      ) VALUES (?, ?, ?, ?, 'Desc ES', 'Desc CA', ?, ?, ?, 1, ?, ?, ?)`,
    )
    insertAct.run('a-1', 'DOG_WALKING', 'Paseador', 'Passejador', 1, 1, 1, 1, NOW, NOW)
    insertAct.run('a-2', 'CAT_VISITS', 'Gatos', 'Gats', 1, 0, 1, 2, NOW, NOW)
    insertAct.run('a-3', 'EVENTS', 'Ferias', 'Fires', 0, 0, 0, 3, NOW, NOW)
    insertAct.run('a-4', 'SOCIAL_MEDIA', 'Redes', 'Xarxes', 0, 0, 0, 4, NOW, NOW)

    // Varias actividades al mismo socio, distintos estados y niveles de experiencia (y NULL)
    const insertMemberAct = db.prepare(
      `INSERT INTO member_activities (
        id, member_id, activity_id, status, assigned_at, assigned_by, experience_level, created_at, updated_at
      ) VALUES (?, 'm-vol', ?, ?, ?, 'u-mgr', ?, ?, ?)`,
    )
    insertMemberAct.run('ma-1', 'a-1', 'enabled', NOW, 'initial', NOW, NOW)
    insertMemberAct.run('ma-2', 'a-2', 'pending_training', NOW, null, NOW, NOW)
    insertMemberAct.run('ma-3', 'a-3', 'suspended', NOW, null, NOW, NOW)
    insertMemberAct.run('ma-4', 'a-4', 'ended', NOW, null, NOW, NOW)

    // Formación y acompañamiento históricos anteriores a assigned_at
    db.prepare(
      `INSERT INTO member_activities (
        id, member_id, activity_id, status, assigned_at, assigned_by,
        training_completed_at, accompaniment_completed_at, experience_level, created_at, updated_at
      ) VALUES ('ma-5', 'm-mgr', 'a-1', 'enabled', ?, 'u-mgr', '2024-06-01T10:00:00Z', '2024-06-15T10:00:00Z', 'advanced', ?, ?)`,
    ).run(NOW, NOW, NOW)
    db.prepare(
      `INSERT INTO member_activities (
        id, member_id, activity_id, status, assigned_at, assigned_by, experience_level, created_at, updated_at
      ) VALUES ('ma-6', 'm-mgr', 'a-2', 'pending_accompaniment', ?, 'u-mgr', 'intermediate', ?, ?)`,
    ).run(NOW, NOW, NOW)

    // Licencias GPP: múltiples históricas, pending, revoked y caducada pero valid
    const insertGpp = db.prepare(
      `INSERT INTO gpp_licenses (
        id, member_id, license_number, issuing_authority, issued_at, expires_at,
        caad_authorized, validation_status, validated_by, validated_at, created_at, updated_at
      ) VALUES (?, 'm-vol', ?, 'Ajuntament', ?, ?, 1, ?, ?, ?, ?, ?)`,
    )
    insertGpp.run('gpp-1', 'LIC-001', '2020-01-01', '2025-01-01', 'valid', 'u-mgr', NOW, NOW, NOW)
    insertGpp.run('gpp-2', 'LIC-002', '2026-01-01', '2031-01-01', 'pending', null, null, NOW, NOW)
    insertGpp.run('gpp-3', 'LIC-003', '2026-02-01', '2031-02-01', 'revoked', 'u-mgr', NOW, NOW, NOW)

    assertIntegrityPragmas(db)
  })

  it('rechaza incumplimientos en membership_fees y membership_payments', () => {
    const db = setupBase0002()

    // Año de cuota duplicado
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO membership_fees (year, amount_cents, valid_from, valid_until, renewal_deadline, created_at, updated_at)
             VALUES (2026, 1500, '2026-01-01', '2026-12-31', '2026-01-31', ?, ?)`,
          )
          .run(NOW, NOW),
      /UNIQUE constraint failed/,
    )

    // Importe anual negativo
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO membership_fees (year, amount_cents, valid_from, valid_until, renewal_deadline, created_at, updated_at)
             VALUES (2027, -100, '2027-01-01', '2027-12-31', '2027-01-31', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Importe anual decimal
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO membership_fees (year, amount_cents, valid_from, valid_until, renewal_deadline, created_at, updated_at)
             VALUES (2027, 15.5, '2027-01-01', '2027-12-31', '2027-01-31', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Fechas de cuota incoherentes
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO membership_fees (year, amount_cents, valid_from, valid_until, renewal_deadline, created_at, updated_at)
             VALUES (2027, 2000, '2027-05-01', '2027-12-31', '2027-01-31', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Pago asociado a socio inexistente
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO membership_payments (
              id, member_id, year, total_amount_cents, fee_amount_cents, donation_amount_cents,
              paid_at, registered_by, created_at, updated_at
            ) VALUES ('p-1', 'm-none', 2026, 1500, 1500, 0, '2026-01-10', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /FOREIGN KEY constraint failed/,
    )

    // Pago asociado a cuota inexistente
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO membership_payments (
              id, member_id, year, total_amount_cents, fee_amount_cents, donation_amount_cents,
              paid_at, registered_by, created_at, updated_at
            ) VALUES ('p-2', 'm-vol', 2099, 1500, 1500, 0, '2026-01-10', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /FOREIGN KEY constraint failed/,
    )

    // Pago asociado a usuario inexistente
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO membership_payments (
              id, member_id, year, total_amount_cents, fee_amount_cents, donation_amount_cents,
              paid_at, registered_by, created_at, updated_at
            ) VALUES ('p-3', 'm-vol', 2026, 1500, 1500, 0, '2026-01-10', 'u-none', ?, ?)`,
          )
          .run(NOW, NOW),
      /FOREIGN KEY constraint failed/,
    )

    // Importe de pago negativo
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO membership_payments (
              id, member_id, year, total_amount_cents, fee_amount_cents, donation_amount_cents,
              paid_at, registered_by, created_at, updated_at
            ) VALUES ('p-4', 'm-vol', 2026, -1500, -1500, 0, '2026-01-10', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Importe de pago decimal
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO membership_payments (
              id, member_id, year, total_amount_cents, fee_amount_cents, donation_amount_cents,
              paid_at, registered_by, created_at, updated_at
            ) VALUES ('p-5', 'm-vol', 2026, 15.5, 15.5, 0, '2026-01-10', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Suma incorrecta entre cuota, donación y total
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO membership_payments (
              id, member_id, year, total_amount_cents, fee_amount_cents, donation_amount_cents,
              paid_at, registered_by, created_at, updated_at
            ) VALUES ('p-6', 'm-vol', 2026, 2000, 1500, 100, '2026-01-10', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Método de pago distinto de bank_transfer
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO membership_payments (
              id, member_id, year, total_amount_cents, fee_amount_cents, donation_amount_cents,
              paid_at, payment_method, registered_by, created_at, updated_at
            ) VALUES ('p-7', 'm-vol', 2026, 1500, 1500, 0, '2026-01-10', 'bizum', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Estado de pago inválido
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO membership_payments (
              id, member_id, year, total_amount_cents, fee_amount_cents, donation_amount_cents,
              paid_at, status, registered_by, created_at, updated_at
            ) VALUES ('p-8', 'm-vol', 2026, 1500, 1500, 0, '2026-01-10', 'paid', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    assertIntegrityPragmas(db)
  })

  it('rechaza incumplimientos en actividades, asignaciones, licencias GPP y borrados referenciados', () => {
    const db = setupBase0002()

    db.prepare(
      `INSERT INTO member_activities (
        id, member_id, activity_id, status, assigned_at, assigned_by, created_at, updated_at
      ) VALUES ('ma-1', 'm-vol', 'act-walk', 'enabled', ?, 'u-mgr', ?, ?)`,
    ).run(NOW, NOW, NOW)

    // Código de actividad duplicado
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO volunteer_activities (
              id, code, name_es, name_ca, description_es, description_ca,
              requires_training, requires_accompaniment, display_order, created_at, updated_at
            ) VALUES ('act-dup', 'DOG_WALKING', 'Dup', 'Dup', 'D', 'D', 1, 1, 2, ?, ?)`,
          )
          .run(NOW, NOW),
      /UNIQUE constraint failed/,
    )

    // Creación de actividad sin indicar requires_training / requires_accompaniment
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO volunteer_activities (
              id, code, name_es, name_ca, description_es, description_ca, display_order, created_at, updated_at
            ) VALUES ('act-no-req', 'NO_REQ', 'Sin req', 'Sense req', 'D', 'D', 5, ?, ?)`,
          )
          .run(NOW, NOW),
      /NOT NULL constraint failed/,
    )

    // Booleano de actividad inválido
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO volunteer_activities (
              id, code, name_es, name_ca, description_es, description_ca,
              requires_training, requires_accompaniment, display_order, created_at, updated_at
            ) VALUES ('act-bad', 'OTHER', 'Otra', 'Altra', 'D', 'D', 2, 0, 2, ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Actividad duplicada para el mismo socio
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO member_activities (
              id, member_id, activity_id, status, assigned_at, assigned_by, created_at, updated_at
            ) VALUES ('ma-dup', 'm-vol', 'act-walk', 'pending_training', ?, 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW, NOW),
      /UNIQUE constraint failed/,
    )

    // Actividad asociada a socio inexistente
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO member_activities (
              id, member_id, activity_id, status, assigned_at, assigned_by, created_at, updated_at
            ) VALUES ('ma-no-m', 'm-none', 'act-walk', 'pending_training', ?, 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW, NOW),
      /FOREIGN KEY constraint failed/,
    )

    // Asignación a actividad inexistente
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO member_activities (
              id, member_id, activity_id, status, assigned_at, assigned_by, created_at, updated_at
            ) VALUES ('ma-no-a', 'm-mgr', 'act-none', 'pending_training', ?, 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW, NOW),
      /FOREIGN KEY constraint failed/,
    )

    // Estado de actividad inválido
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO member_activities (
              id, member_id, activity_id, status, assigned_at, assigned_by, created_at, updated_at
            ) VALUES ('ma-bad-st', 'm-mgr', 'act-walk', 'active', ?, 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW, NOW),
      /CHECK constraint failed/,
    )

    // Nivel de experiencia inválido
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO member_activities (
              id, member_id, activity_id, status, assigned_at, assigned_by, experience_level, created_at, updated_at
            ) VALUES ('ma-bad-exp', 'm-mgr', 'act-walk', 'enabled', ?, 'u-mgr', 'expert', ?, ?)`,
          )
          .run(NOW, NOW, NOW),
      /CHECK constraint failed/,
    )

    // Licencia asociada a socio inexistente
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO gpp_licenses (
              id, member_id, license_number, issuing_authority, issued_at, expires_at, created_at, updated_at
            ) VALUES ('g-no-m', 'm-none', 'L-1', 'Ajuntament', '2026-01-01', '2030-01-01', ?, ?)`,
          )
          .run(NOW, NOW),
      /FOREIGN KEY constraint failed/,
    )

    // Booleano caad_authorized inválido
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO gpp_licenses (
              id, member_id, license_number, issuing_authority, issued_at, expires_at, caad_authorized, created_at, updated_at
            ) VALUES ('g-bad-bool', 'm-vol', 'L-2', 'Ajuntament', '2026-01-01', '2030-01-01', 2, ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Estado de licencia inválido
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO gpp_licenses (
              id, member_id, license_number, issuing_authority, issued_at, expires_at, validation_status, created_at, updated_at
            ) VALUES ('g-bad-st', 'm-vol', 'L-3', 'Ajuntament', '2026-01-01', '2030-01-01', 'expired', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Caducidad anterior a expedición
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO gpp_licenses (
              id, member_id, license_number, issuing_authority, issued_at, expires_at, created_at, updated_at
            ) VALUES ('g-bad-dt', 'm-vol', 'L-4', 'Ajuntament', '2026-05-01', '2026-01-01', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Eliminación de registros referenciados (actividad y socio)
    assertSqliteError(
      () =>
        db
          .prepare('DELETE FROM volunteer_activities WHERE id = ?')
          .run('act-walk'),
      /FOREIGN KEY constraint failed/,
    )
    assertSqliteError(
      () => db.prepare('DELETE FROM members WHERE id = ?').run('m-vol'),
      /FOREIGN KEY constraint failed/,
    )

    assertIntegrityPragmas(db)
  })
})
