import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  assertIntegrityPragmas,
  assertSqliteError,
  createInMemoryDatabase,
  getTableNames,
} from './migration-helper.ts'

const NOW = '2026-01-01T00:00:00Z'

function setupBase0001() {
  const db = createInMemoryDatabase(['0001_members_users.sql'])

  db.prepare(
    `INSERT INTO members (id, membership_number, first_name, last_name, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run('m-1', 1, 'Ana', 'García', 'active', NOW, NOW)

  db.prepare(
    `INSERT INTO members (id, membership_number, first_name, last_name, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run('m-2', 2, 'Marc', 'Vila', 'active', NOW, NOW)

  db.prepare(
    `INSERT INTO users (id, member_id, email, google_sub, role, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, 'manager', 'active', ?, ?)`,
  ).run('u-1', 'm-1', 'ana.garcia@example.com', 'sub-1', NOW, NOW)

  return db
}

describe('Migración 0001_members_users.sql', () => {
  it('crea exclusivamente las tablas members y users y supera pruebas positivas', () => {
    const db = createInMemoryDatabase(['0001_members_users.sql'])

    assert.deepEqual(getTableNames(db), ['members', 'users'])

    // Socio sin usuario
    db.prepare(
      `INSERT INTO members (id, membership_number, first_name, last_name, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run('m-1', 1, 'Ana', 'García', 'active', NOW, NOW)

    // Socio histórico con campos opcionales NULL
    db.prepare(
      `INSERT INTO members (
        id, membership_number, first_name, last_name,
        identity_document, birth_date, phone, postal_code, city, joined_at,
        status, left_at, leaving_reason, internal_notes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, NULL, NULL, NULL, NULL, NULL, NULL, ?, NULL, NULL, NULL, ?, ?)`,
    ).run('m-2', 2, 'Marc', 'Vila', 'active', NOW, NOW)

    // Usuario asociado a socio existente con idioma por defecto ('ca') y google_sub NULL
    db.prepare(
      `INSERT INTO users (id, member_id, email, google_sub, created_at, updated_at)
       VALUES (?, ?, ?, NULL, ?, ?)`,
    ).run('u-1', 'm-1', 'ana.garcia@example.com', NOW, NOW)

    // Segundo usuario con google_sub NULL (UNIQUE permite múltiples NULL)
    db.prepare(
      `INSERT INTO users (id, member_id, email, google_sub, role, preferred_language, created_at, updated_at)
       VALUES (?, ?, ?, NULL, 'manager', 'es', ?, ?)`,
    ).run('u-2', 'm-2', 'marc.vila@example.com', NOW, NOW)

    const u1 = db
      .prepare('SELECT preferred_language FROM users WHERE id = ?')
      .get('u-1') as { preferred_language: string }
    const u2 = db
      .prepare('SELECT role, preferred_language FROM users WHERE id = ?')
      .get('u-2') as { role: string; preferred_language: string }

    assert.equal(u1.preferred_language, 'ca')
    assert.equal(u2.role, 'manager')
    assert.equal(u2.preferred_language, 'es')

    assertIntegrityPragmas(db)
  })

  it('rechaza valores inválidos en members (pruebas negativas)', () => {
    const db = setupBase0001()

    // Número de socio duplicado
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO members (id, membership_number, first_name, last_name, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?)`,
          )
          .run('m-dup', 1, 'Otro', 'Socio', NOW, NOW),
      /UNIQUE constraint failed/,
    )

    // Número de socio no positivo (0)
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO members (id, membership_number, first_name, last_name, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?)`,
          )
          .run('m-zero', 0, 'Cero', 'Socio', NOW, NOW),
      /CHECK constraint failed/,
    )

    // Número de socio negativo
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO members (id, membership_number, first_name, last_name, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?)`,
          )
          .run('m-neg', -5, 'Negativo', 'Socio', NOW, NOW),
      /CHECK constraint failed/,
    )

    // Número de socio decimal
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO members (id, membership_number, first_name, last_name, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?)`,
          )
          .run('m-dec', 1.5, 'Decimal', 'Socio', NOW, NOW),
      /CHECK constraint failed/,
    )

    // Número de socio texto no numérico
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO members (id, membership_number, first_name, last_name, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?)`,
          )
          .run('m-txt', 'abc', 'Texto', 'Socio', NOW, NOW),
      /CHECK constraint failed/,
    )

    // Estado de socio no permitido
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO members (id, membership_number, first_name, last_name, status, created_at, updated_at)
             VALUES (?, ?, ?, ?, 'suspended', ?, ?)`,
          )
          .run('m-bad-status', 10, 'Mal', 'Estado', NOW, NOW),
      /CHECK constraint failed/,
    )

    // Eliminación de socio referenciado por users
    assertSqliteError(
      () => db.prepare('DELETE FROM members WHERE id = ?').run('m-1'),
      /FOREIGN KEY constraint failed/,
    )

    assertIntegrityPragmas(db)
  })

  it('rechaza valores inválidos e integridad en users (pruebas negativas)', () => {
    const db = setupBase0001()

    // Usuario asociado a socio inexistente
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO users (id, member_id, email, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?)`,
          )
          .run('u-orphan', 'm-inexistente', 'orphan@example.com', NOW, NOW),
      /FOREIGN KEY constraint failed/,
    )

    // Dos usuarios asociados al mismo socio
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO users (id, member_id, email, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?)`,
          )
          .run('u-dup-member', 'm-1', 'otra.ana@example.com', NOW, NOW),
      /UNIQUE constraint failed/,
    )

    // Email duplicado exacto
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO users (id, member_id, email, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?)`,
          )
          .run('u-dup-email', 'm-2', 'ana.garcia@example.com', NOW, NOW),
      /UNIQUE constraint failed/,
    )

    // Email duplicado con distinta capitalización
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO users (id, member_id, email, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?)`,
          )
          .run('u-dup-case', 'm-2', 'ANA.GARCIA@EXAMPLE.COM', NOW, NOW),
      /UNIQUE constraint failed/,
    )

    // google_sub duplicado
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO users (id, member_id, email, google_sub, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?)`,
          )
          .run('u-dup-sub', 'm-2', 'marc.vila@example.com', 'sub-1', NOW, NOW),
      /UNIQUE constraint failed/,
    )

    // Rol no permitido
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO users (id, member_id, email, role, created_at, updated_at)
             VALUES (?, ?, ?, 'admin', ?, ?)`,
          )
          .run('u-bad-role', 'm-2', 'marc.vila@example.com', NOW, NOW),
      /CHECK constraint failed/,
    )

    // Estado de usuario no permitido
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO users (id, member_id, email, status, created_at, updated_at)
             VALUES (?, ?, ?, 'deleted', ?, ?)`,
          )
          .run('u-bad-status', 'm-2', 'marc.vila@example.com', NOW, NOW),
      /CHECK constraint failed/,
    )

    // Idioma no permitido
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO users (id, member_id, email, preferred_language, created_at, updated_at)
             VALUES (?, ?, ?, 'en', ?, ?)`,
          )
          .run('u-bad-lang', 'm-2', 'marc.vila@example.com', NOW, NOW),
      /CHECK constraint failed/,
    )

    // Valor inválido de senior_mode
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO users (id, member_id, email, senior_mode, created_at, updated_at)
             VALUES (?, ?, ?, 2, ?, ?)`,
          )
          .run('u-bad-senior', 'm-2', 'marc.vila@example.com', NOW, NOW),
      /CHECK constraint failed/,
    )

    assertIntegrityPragmas(db)
  })
})
