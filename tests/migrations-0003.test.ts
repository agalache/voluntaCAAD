import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  assertIntegrityPragmas,
  assertSqliteError,
  createInMemoryDatabase,
  getTableNames,
} from './migration-helper.ts'

const NOW = '2026-01-01T00:00:00Z'

function setupBase0003() {
  const db = createInMemoryDatabase([
    '0001_members_users.sql',
    '0002_memberships_activities.sql',
    '0003_dogs.sql',
  ])

  db.prepare(
    `INSERT INTO members (id, membership_number, first_name, last_name, status, created_at, updated_at)
     VALUES ('m-mgr', 1, 'Clara', 'Soler', 'active', ?, ?)`,
  ).run(NOW, NOW)

  db.prepare(
    `INSERT INTO users (id, member_id, email, role, status, created_at, updated_at)
     VALUES ('u-mgr', 'm-mgr', 'clara@example.com', 'manager', 'active', ?, ?)`,
  ).run(NOW, NOW)

  db.prepare(
    `INSERT INTO dogs (id, name, is_gpp, created_at, updated_at)
     VALUES ('dog-1', 'Brisa', 0, ?, ?)`,
  ).run(NOW, NOW)

  return db
}

describe('Migración 0003_dogs.sql', () => {
  it('verifica la estructura de las 11 tablas y ausencia de columnas prohibidas en dogs', () => {
    const db = createInMemoryDatabase([
      '0001_members_users.sql',
      '0002_memberships_activities.sql',
      '0003_dogs.sql',
    ])

    assert.deepEqual(getTableNames(db), [
      'dog_references',
      'dog_status_history',
      'dog_stays',
      'dogs',
      'gpp_licenses',
      'member_activities',
      'members',
      'membership_fees',
      'membership_payments',
      'users',
      'volunteer_activities',
    ])

    const dogCols = (
      db.prepare('PRAGMA table_info(dogs);').all() as Array<{ name: string }>
    ).map((c) => c.name)

    const forbidden = [
      'shelter_reference',
      'health_status',
      'first_entry_date',
      'last_entry_date',
      'housing_type',
      'cohabitation_type',
      'has_never_walked',
      'days_since_last_walk',
    ]
    for (const col of forbidden) {
      assert.equal(dogCols.includes(col), false, `Columna prohibida encontrada: ${col}`)
    }

    assertIntegrityPragmas(db)
  })

  it('supera todas las pruebas positivas de dogs, referencias, estancias e histórico', () => {
    const db = setupBase0003()

    // Perro GPP, mismo nombre permitido, dificultades, último paseo conocido
    db.prepare(
      `INSERT INTO dogs (
        id, name, is_gpp, status, walking_status, walking_difficulty,
        last_walk_status, legacy_last_walk_date, created_at, updated_at
      ) VALUES ('dog-gpp', 'Brisa', 1, 'available', 'allowed', 'difficult', 'known', '2026-01-15', ?, ?)`,
    ).run(NOW, NOW)

    // Perro NO GPP pendiente de valoración, nunca ha paseado, todas las dificultades
    const insertDog = db.prepare(
      `INSERT INTO dogs (
        id, name, is_gpp, walking_status, walking_difficulty, last_walk_status, created_at, updated_at
      ) VALUES (?, ?, 0, ?, ?, ?, ?, ?)`,
    )
    insertDog.run('dog-never', 'Toby', 'pending_assessment', 'very_easy', 'never_walked', NOW, NOW)
    insertDog.run('dog-unk', 'Luna', 'allowed', 'moderate', 'unknown', NOW, NOW)
    insertDog.run('dog-easy', 'Nala', 'allowed', 'easy', 'unknown', NOW, NOW)

    // Referencias: actual, histórica y numérica antigua + cambio de referencia actual
    db.prepare(
      `INSERT INTO dog_references (id, dog_id, reference, valid_until, is_current, created_at, updated_at)
       VALUES ('ref-old-num', 'dog-1', '0418', '2025-05-10', 0, ?, ?)`,
    ).run(NOW, NOW)
    db.prepare(
      `INSERT INTO dog_references (id, dog_id, reference, valid_from, is_current, created_at, updated_at)
       VALUES ('ref-cur-1', 'dog-1', '2025-0142', '2025-05-10', 1, ?, ?)`,
    ).run(NOW, NOW)

    // Cambio de referencia actual conservando anteriores
    db.prepare('UPDATE dog_references SET is_current = 0 WHERE id = ?').run('ref-cur-1')
    db.prepare(
      `INSERT INTO dog_references (id, dog_id, reference, valid_from, is_current, created_at, updated_at)
       VALUES ('ref-cur-2', 'dog-1', '2026-0005', '2026-01-05', 1, ?, ?)`,
    ).run(NOW, NOW)

    // Estancias: real, estimada, bisiesto válido, cerrar estancia y registrar reingreso (varias estancias)
    db.prepare(
      `INSERT INTO dog_stays (id, dog_id, entry_date, is_entry_date_estimated, exit_date, is_open, registered_by, created_at, updated_at)
       VALUES ('stay-1', 'dog-1', '2024-02-29', 0, '2025-09-01', 0, 'u-mgr', ?, ?)`,
    ).run(NOW, NOW)
    db.prepare(
      `INSERT INTO dog_stays (id, dog_id, entry_date, is_entry_date_estimated, is_open, registered_by, created_at, updated_at)
       VALUES ('stay-2', 'dog-1', '2026-01-05', 0, 1, 'u-mgr', ?, ?)`,
    ).run(NOW, NOW)
    db.prepare(
      `INSERT INTO dog_stays (id, dog_id, entry_date, is_entry_date_estimated, is_open, registered_by, created_at, updated_at)
       VALUES ('stay-est', 'dog-gpp', '2022-01-01', 1, 1, 'u-mgr', ?, ?)`,
    ).run(NOW, NOW)

    // Histórico de estados: inicial, cambio con usuario y cambio sin usuario (importación)
    db.prepare(
      `INSERT INTO dog_status_history (id, dog_id, previous_status, new_status, changed_at, changed_by, created_at)
       VALUES ('hist-1', 'dog-1', NULL, 'available', ?, NULL, ?)`,
    ).run(NOW, NOW)
    db.prepare(
      `INSERT INTO dog_status_history (id, dog_id, previous_status, new_status, changed_at, changed_by, created_at)
       VALUES ('hist-2', 'dog-1', 'available', 'adopted', '2025-09-01T10:00:00Z', 'u-mgr', ?)`,
    ).run(NOW)

    assertIntegrityPragmas(db)
  })

  it('rechaza valores inválidos en dogs (pruebas negativas)', () => {
    const db = setupBase0003()

    // UUID duplicado
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dogs (id, name, is_gpp, created_at, updated_at)
             VALUES ('dog-1', 'Otro', 0, ?, ?)`,
          )
          .run(NOW, NOW),
      /UNIQUE constraint failed/,
    )

    // Nombre vacío
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dogs (id, name, is_gpp, created_at, updated_at)
             VALUES ('dog-empty', '   ', 0, ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Booleano GPP inválido
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dogs (id, name, is_gpp, created_at, updated_at)
             VALUES ('dog-gpp-bad', 'Rex', 2, ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Estado administrativo inválido
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dogs (id, name, is_gpp, status, created_at, updated_at)
             VALUES ('dog-st-bad', 'Rex', 0, 'archived', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Autorización de paseo inválida
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dogs (id, name, is_gpp, walking_status, created_at, updated_at)
             VALUES ('dog-ws-bad', 'Rex', 0, 'forbidden', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Dificultad inválida
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dogs (id, name, is_gpp, walking_difficulty, created_at, updated_at)
             VALUES ('dog-wd-bad', 'Rex', 0, 'extreme', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Categoría de tamaño inválida
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dogs (id, name, is_gpp, size_category, created_at, updated_at)
             VALUES ('dog-sz-bad', 'Rex', 0, 'giant', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Compatibilidad inválida
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dogs (id, name, is_gpp, cat_compatibility, created_at, updated_at)
             VALUES ('dog-cat-bad', 'Rex', 0, 'selective', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Duración de paseo negativa y decimal
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dogs (id, name, is_gpp, max_walk_minutes, created_at, updated_at)
             VALUES ('dog-min-neg', 'Rex', 0, -10, ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dogs (id, name, is_gpp, max_walk_minutes, created_at, updated_at)
             VALUES ('dog-min-dec', 'Rex', 0, 15.5, ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // last_walk_status inválido y coherencia DEC-008
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dogs (id, name, is_gpp, last_walk_status, created_at, updated_at)
             VALUES ('dog-lws-bad', 'Rex', 0, 'pending', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dogs (id, name, is_gpp, last_walk_status, legacy_last_walk_date, created_at, updated_at)
             VALUES ('dog-known-null', 'Rex', 0, 'known', NULL, ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dogs (id, name, is_gpp, last_walk_status, legacy_last_walk_date, created_at, updated_at)
             VALUES ('dog-never-dt', 'Rex', 0, 'never_walked', '2026-01-01', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dogs (id, name, is_gpp, last_walk_status, legacy_last_walk_date, created_at, updated_at)
             VALUES ('dog-unk-dt', 'Rex', 0, 'unknown', '2026-01-01', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    assertIntegrityPragmas(db)
  })

  it('rechaza valores inválidos e integridad en referencias, estancias, histórico y borrados', () => {
    const db = setupBase0003()

    db.prepare(
      `INSERT INTO dogs (id, name, is_gpp, created_at, updated_at)
       VALUES ('dog-2', 'Max', 0, ?, ?)`,
    ).run(NOW, NOW)

    db.prepare(
      `INSERT INTO dog_references (id, dog_id, reference, is_current, created_at, updated_at)
       VALUES ('ref-1', 'dog-1', '2025-0001', 1, ?, ?)`,
    ).run(NOW, NOW)
    db.prepare(
      `INSERT INTO dog_stays (id, dog_id, entry_date, is_open, registered_by, created_at, updated_at)
       VALUES ('stay-1', 'dog-1', '2025-05-10', 1, 'u-mgr', ?, ?)`,
    ).run(NOW, NOW)
    db.prepare(
      `INSERT INTO dog_status_history (id, dog_id, new_status, changed_at, changed_by, created_at)
       VALUES ('hist-1', 'dog-1', 'available', ?, 'u-mgr', ?)`,
    ).run(NOW, NOW)

    // Referencia CAAD duplicada
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_references (id, dog_id, reference, is_current, created_at, updated_at)
             VALUES ('ref-dup', 'dog-2', '2025-0001', 1, ?, ?)`,
          )
          .run(NOW, NOW),
      /UNIQUE constraint failed/,
    )

    // Referencia vacía
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_references (id, dog_id, reference, is_current, created_at, updated_at)
             VALUES ('ref-empty', 'dog-2', '  ', 1, ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Dos referencias actuales del mismo perro
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_references (id, dog_id, reference, is_current, created_at, updated_at)
             VALUES ('ref-two-cur', 'dog-1', '2026-0002', 1, ?, ?)`,
          )
          .run(NOW, NOW),
      /UNIQUE constraint failed/,
    )

    // Referencia asociada a perro inexistente
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_references (id, dog_id, reference, is_current, created_at, updated_at)
             VALUES ('ref-no-dog', 'dog-none', '2026-0003', 1, ?, ?)`,
          )
          .run(NOW, NOW),
      /FOREIGN KEY constraint failed/,
    )

    // Fecha de fin de referencia anterior al inicio
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_references (id, dog_id, reference, valid_from, valid_until, is_current, created_at, updated_at)
             VALUES ('ref-bad-dt', 'dog-2', '2026-0004', '2026-05-01', '2026-01-01', 1, ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Estancia sin fecha de entrada
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_stays (id, dog_id, entry_date, is_open, registered_by, created_at, updated_at)
             VALUES ('stay-null', 'dog-2', NULL, 1, 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /NOT NULL constraint failed/,
    )

    // Inserción sin indicar is_open
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_stays (id, dog_id, entry_date, registered_by, created_at, updated_at)
             VALUES ('stay-no-open', 'dog-2', '2026-01-01', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /NOT NULL constraint failed/,
    )

    // Fechas de entrada inválidas (texto arbitrario, formato incorrecto, 2026-02-30, 2026-04-31, 2026-01-32, mes 13, no bisiesto, año 0000)
    for (const [idx, badDate] of [
      'texto-libre',
      '01-01-2026',
      '2026-02-30',
      '2026-04-31',
      '2026-01-32',
      '2026-13-01',
      '2025-02-29',
      '0000-01-01',
    ].entries()) {
      assertSqliteError(
        () =>
          db
            .prepare(
              `INSERT INTO dog_stays (id, dog_id, entry_date, is_open, registered_by, created_at, updated_at)
               VALUES (?, 'dog-2', ?, 1, 'u-mgr', ?, ?)`,
            )
            .run(`stay-bad-dt-${idx}`, badDate, NOW, NOW),
        /CHECK constraint failed/,
      )
    }

    // Fecha de salida inválida
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_stays (id, dog_id, entry_date, exit_date, is_open, registered_by, created_at, updated_at)
             VALUES ('stay-bad-exit-cal', 'dog-2', '2026-01-01', '2026-02-30', 0, 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Booleano fecha estimada inválido
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_stays (id, dog_id, entry_date, is_entry_date_estimated, is_open, registered_by, created_at, updated_at)
             VALUES ('stay-est-bad', 'dog-2', '2026-01-01', 2, 1, 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Dos estancias abiertas del mismo perro
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_stays (id, dog_id, entry_date, is_open, registered_by, created_at, updated_at)
             VALUES ('stay-two-open', 'dog-1', '2026-01-01', 1, 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /UNIQUE constraint failed/,
    )

    // Salida anterior a entrada
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_stays (id, dog_id, entry_date, exit_date, is_open, registered_by, created_at, updated_at)
             VALUES ('stay-bad-exit', 'dog-2', '2026-05-01', '2026-01-01', 0, 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Estancia abierta con fecha de salida
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_stays (id, dog_id, entry_date, exit_date, is_open, registered_by, created_at, updated_at)
             VALUES ('stay-open-exit', 'dog-2', '2026-01-01', '2026-02-01', 1, 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Estancia asociada a perro inexistente
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_stays (id, dog_id, entry_date, is_open, registered_by, created_at, updated_at)
             VALUES ('stay-no-dog', 'dog-none', '2026-01-01', 1, 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /FOREIGN KEY constraint failed/,
    )

    // Estado histórico previo inválido
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_status_history (id, dog_id, previous_status, new_status, changed_at, created_at)
             VALUES ('h-bad-prev', 'dog-1', 'archived', 'available', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Estado histórico nuevo inválido
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_status_history (id, dog_id, previous_status, new_status, changed_at, created_at)
             VALUES ('h-bad-new', 'dog-1', 'available', 'archived', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Histórico asociado a perro inexistente
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_status_history (id, dog_id, new_status, changed_at, created_at)
             VALUES ('h-no-dog', 'dog-none', 'available', ?, ?)`,
          )
          .run(NOW, NOW),
      /FOREIGN KEY constraint failed/,
    )

    // Usuario responsable inexistente
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_status_history (id, dog_id, new_status, changed_at, changed_by, created_at)
             VALUES ('h-no-user', 'dog-1', 'available', ?, 'u-none', ?)`,
          )
          .run(NOW, NOW),
      /FOREIGN KEY constraint failed/,
    )

    // Eliminación de perro con referencias, estancias o históricos asociados
    assertSqliteError(
      () => db.prepare('DELETE FROM dogs WHERE id = ?').run('dog-1'),
      /FOREIGN KEY constraint failed/,
    )

    assertIntegrityPragmas(db)
  })
})
