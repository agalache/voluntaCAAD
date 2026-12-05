import assert from 'node:assert/strict'
import type { DatabaseSync } from 'node:sqlite'
import { describe, it } from 'node:test'
import {
  assertIntegrityPragmas,
  assertSqliteError,
  createInMemoryDatabase,
  getTableNames,
} from './migration-helper.ts'

const NOW = '2026-01-01T00:00:00Z'

function setupBase0004() {
  const db = createInMemoryDatabase([
    '0001_members_users.sql',
    '0002_memberships_activities.sql',
    '0003_dogs.sql',
    '0004_dog_health_kennels.sql',
  ])

  db.prepare(
    `INSERT INTO members (id, membership_number, first_name, last_name, status, created_at, updated_at)
     VALUES ('m-mgr', 1, 'Clara', 'Soler', 'active', ?, ?)`,
  ).run(NOW, NOW)

  db.prepare(
    `INSERT INTO users (id, member_id, email, role, status, created_at, updated_at)
     VALUES ('u-mgr', 'm-mgr', 'clara@example.com', 'manager', 'active', ?, ?)`,
  ).run(NOW, NOW)

  const insertDog = db.prepare(
    `INSERT INTO dogs (id, name, is_gpp, health_assessed_at, created_at, updated_at)
     VALUES (?, ?, 0, ?, ?, ?)`,
  )
  insertDog.run('dog-thor', 'Thor', null, NOW, NOW)
  insertDog.run('dog-luna', 'Luna', NOW, NOW, NOW)
  insertDog.run('dog-max', 'Max', NOW, NOW, NOW)
  insertDog.run('dog-hist', 'Hist', NOW, NOW, NOW)

  const insertStay = db.prepare(
    `INSERT INTO dog_stays (id, dog_id, entry_date, is_open, registered_by, created_at, updated_at)
     VALUES (?, ?, '2026-01-01', ?, 'u-mgr', ?, ?)`,
  )
  insertStay.run('st-thor', 'dog-thor', 1, NOW, NOW)
  insertStay.run('st-luna', 'dog-luna', 1, NOW, NOW)
  insertStay.run('st-max', 'dog-max', 1, NOW, NOW)
  insertStay.run('st-hist', 'dog-hist', 0, NOW, NOW)

  return db
}

function getCalculatedHealthStatus(db: DatabaseSync, dogId: string): string {
  const row = db
    .prepare(
      `SELECT
        CASE
          WHEN EXISTS (
            SELECT 1 FROM dog_pathologies p
            WHERE p.dog_id = d.id AND p.status = 'active'
          ) THEN 'has_pathologies'
          WHEN d.health_assessed_at IS NOT NULL THEN 'no_known_pathologies'
          ELSE 'unknown'
        END AS calculated_health_status
       FROM dogs d
       WHERE d.id = ?`,
    )
    .get(dogId) as { calculated_health_status: string }
  return row.calculated_health_status
}

function getCohabitationInfo(db: DatabaseSync, dogId: string) {
  return db
    .prepare(
      `SELECT
        (
          SELECT COUNT(*)
          FROM dog_kennel_assignments a_self
          JOIN dog_kennel_assignments a_other
            ON a_other.kennel_id = a_self.kennel_id
           AND a_other.ended_at IS NULL
           AND a_other.dog_id != a_self.dog_id
          JOIN dog_stays s_other
            ON s_other.dog_id = a_other.dog_id
           AND s_other.is_open = 1
          WHERE a_self.dog_id = d.id
            AND a_self.ended_at IS NULL
        ) AS active_companions_count
       FROM dogs d
       WHERE d.id = ?`,
    )
    .get(dogId) as { active_companions_count: number }
}

describe('Migración 0004_dog_health_kennels.sql', () => {
  it('verifica las 15 tablas funcionales y ausencia de columnas redundantes en dogs', () => {
    const db = createInMemoryDatabase([
      '0001_members_users.sql',
      '0002_memberships_activities.sql',
      '0003_dogs.sql',
      '0004_dog_health_kennels.sql',
    ])

    assert.deepEqual(getTableNames(db), [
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

    const dogCols = (
      db.prepare('PRAGMA table_info(dogs);').all() as Array<{ name: string }>
    ).map((c) => c.name)
    for (const col of ['health_status', 'housing_type', 'cohabitation_type', 'lives_alone']) {
      assert.equal(dogCols.includes(col), false, `Columna redundante encontrada: ${col}`)
    }

    assertIntegrityPragmas(db)
  })

  it('supera pruebas positivas de patologías y cálculo de estado sanitario (DEC-007)', () => {
    const db = setupBase0004()

    // 1. Sin patologías y sin valoración -> unknown
    assert.equal(getCalculatedHealthStatus(db, 'dog-thor'), 'unknown')

    // 2. Sin patologías y con valoración -> no_known_pathologies
    assert.equal(getCalculatedHealthStatus(db, 'dog-luna'), 'no_known_pathologies')

    // 3. Una patología activa (sin fecha de diagnóstico) -> has_pathologies
    db.prepare(
      `INSERT INTO dog_pathologies (id, dog_id, name, status, care_notes, registered_by, created_at, updated_at)
       VALUES ('pat-1', 'dog-thor', 'Otitis crónica', 'active', 'Limpieza semanal', 'u-mgr', ?, ?)`,
    ).run(NOW, NOW)
    assert.equal(getCalculatedHealthStatus(db, 'dog-thor'), 'has_pathologies')

    // 4. Varias patologías activas con nombres libres -> has_pathologies
    db.prepare(
      `INSERT INTO dog_pathologies (id, dog_id, name, status, diagnosed_at, registered_by, created_at, updated_at)
       VALUES ('pat-2', 'dog-thor', 'Alergia estacional leve', 'active', '2026-01-05', 'u-mgr', ?, ?)`,
    ).run(NOW, NOW)
    assert.equal(getCalculatedHealthStatus(db, 'dog-thor'), 'has_pathologies')

    // 5. Resolver patologías y conservar históricas; sin valoración -> unknown
    db.prepare(
      `UPDATE dog_pathologies SET status = 'resolved', resolved_at = '2026-02-01', updated_by = 'u-mgr'
       WHERE dog_id = 'dog-thor'`,
    ).run()
    assert.equal(getCalculatedHealthStatus(db, 'dog-thor'), 'unknown')

    // 6. Todas resueltas y con valoración -> no_known_pathologies
    db.prepare(
      `INSERT INTO dog_pathologies (id, dog_id, name, status, diagnosed_at, resolved_at, registered_by, created_at, updated_at)
       VALUES ('pat-3', 'dog-luna', 'Gastritis puntual', 'resolved', '2025-12-01', '2025-12-10', 'u-mgr', ?, ?)`,
    ).run(NOW, NOW)
    assert.equal(getCalculatedHealthStatus(db, 'dog-luna'), 'no_known_pathologies')

    assertIntegrityPragmas(db)
  })

  it('rechaza incumplimientos en dog_pathologies (pruebas negativas)', () => {
    const db = setupBase0004()

    // Perro inexistente
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_pathologies (id, dog_id, name, registered_by, created_at, updated_at)
             VALUES ('p-no-dog', 'dog-none', 'Otitis', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /FOREIGN KEY constraint failed/,
    )

    // Usuario inexistente
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_pathologies (id, dog_id, name, registered_by, created_at, updated_at)
             VALUES ('p-no-usr', 'dog-thor', 'Otitis', 'u-none', ?, ?)`,
          )
          .run(NOW, NOW),
      /FOREIGN KEY constraint failed/,
    )

    // Nombre vacío
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_pathologies (id, dog_id, name, registered_by, created_at, updated_at)
             VALUES ('p-empty', 'dog-thor', '   ', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Estado inválido
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_pathologies (id, dog_id, name, status, registered_by, created_at, updated_at)
             VALUES ('p-bad-st', 'dog-thor', 'Otitis', 'chronic', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Resolución anterior al diagnóstico
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_pathologies (id, dog_id, name, status, diagnosed_at, resolved_at, registered_by, created_at, updated_at)
             VALUES ('p-bad-dt', 'dog-thor', 'Otitis', 'resolved', '2026-05-01', '2026-01-01', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    // Patología activa con fecha de resolución
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_pathologies (id, dog_id, name, status, resolved_at, registered_by, created_at, updated_at)
             VALUES ('p-act-res', 'dog-thor', 'Otitis', 'active', '2026-02-01', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    assertIntegrityPragmas(db)
  })

  it('supera pruebas positivas y negativas de dog_restrictions', () => {
    const db = setupBase0004()

    const types = [
      'duration',
      'intensity',
      'terrain',
      'equipment',
      'handling',
      'feeding',
      'other',
    ]
    const insertRes = db.prepare(
      `INSERT INTO dog_restrictions (
        id, dog_id, restriction_type, title, description, status, valid_from, valid_until, registered_by, created_at, updated_at
      ) VALUES (?, 'dog-thor', ?, ?, 'Descripción', 'active', ?, ?, 'u-mgr', ?, ?)`,
    )
    for (const [idx, rType] of types.entries()) {
      const validFrom = idx === 0 ? null : '2026-01-01'
      const validUntil = idx === 0 ? null : '2026-01-15'
      insertRes.run(`res-${idx}`, rType, `Título ${rType}`, validFrom, validUntil, NOW, NOW)
    }

    // Desactivar conservando histórico y comprobar que walking_status no cambia automáticamente
    db.prepare(
      `UPDATE dog_restrictions SET status = 'inactive', deactivated_at = ?, deactivation_reason = 'Superada', updated_by = 'u-mgr'
       WHERE id = 'res-0'`,
    ).run(NOW)

    const thor = db
      .prepare('SELECT walking_status FROM dogs WHERE id = ?')
      .get('dog-thor') as { walking_status: string }
    assert.equal(thor.walking_status, 'pending_assessment')

    // Negativas: perro inexistente, usuario inexistente, tipo inválido, estado inválido, título vacío, descripción vacía, fecha fin < inicio
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_restrictions (id, dog_id, restriction_type, title, description, registered_by, created_at, updated_at)
             VALUES ('r-1', 'dog-none', 'other', 'T', 'D', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /FOREIGN KEY constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_restrictions (id, dog_id, restriction_type, title, description, registered_by, created_at, updated_at)
             VALUES ('r-2', 'dog-thor', 'other', 'T', 'D', 'u-none', ?, ?)`,
          )
          .run(NOW, NOW),
      /FOREIGN KEY constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_restrictions (id, dog_id, restriction_type, title, description, registered_by, created_at, updated_at)
             VALUES ('r-3', 'dog-thor', 'weather', 'T', 'D', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_restrictions (id, dog_id, restriction_type, title, description, status, registered_by, created_at, updated_at)
             VALUES ('r-4', 'dog-thor', 'other', 'T', 'D', 'expired', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_restrictions (id, dog_id, restriction_type, title, description, registered_by, created_at, updated_at)
             VALUES ('r-5', 'dog-thor', 'other', '  ', 'D', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_restrictions (id, dog_id, restriction_type, title, description, registered_by, created_at, updated_at)
             VALUES ('r-6', 'dog-thor', 'other', 'T', '   ', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_restrictions (id, dog_id, restriction_type, title, description, valid_from, valid_until, registered_by, created_at, updated_at)
             VALUES ('r-7', 'dog-thor', 'other', 'T', 'D', '2026-05-01', '2026-01-01', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )

    assertIntegrityPragmas(db)
  })

  it('supera pruebas positivas, negativas y cálculo de convivencia en jaulas (DEC-010)', () => {
    const db = setupBase0004()

    db.prepare(
      `INSERT INTO kennels (id, code, name, description, is_active, created_at, updated_at)
       VALUES ('ken-1', 'GRP-A01', 'Patio A1', 'Grupo interno', 1, ?, ?)`,
    ).run(NOW, NOW)
    db.prepare(
      `INSERT INTO kennels (id, code, name, is_active, created_at, updated_at)
       VALUES ('ken-2', 'GRP-B01', 'Patio B1', 1, ?, ?)`,
    ).run(NOW, NOW)

    // Caso A: Thor sin asignación -> vive solo (0 compañeros)
    assert.equal(getCohabitationInfo(db, 'dog-thor').active_companions_count, 0)

    // Asignar solo a Thor + perro histórico cerrado (el histórico NO debe contar como compañero actual)
    db.prepare(
      `INSERT INTO dog_kennel_assignments (id, dog_id, kennel_id, assigned_at, assigned_by, created_at, updated_at)
       VALUES ('ka-thor-1', 'dog-thor', 'ken-1', ?, 'u-mgr', ?, ?)`,
    ).run(NOW, NOW, NOW)
    db.prepare(
      `INSERT INTO dog_kennel_assignments (id, dog_id, kennel_id, assigned_at, assigned_by, created_at, updated_at)
       VALUES ('ka-hist-1', 'dog-hist', 'ken-1', ?, 'u-mgr', ?, ?)`,
    ).run(NOW, NOW, NOW)
    assert.equal(getCohabitationInfo(db, 'dog-thor').active_companions_count, 0)

    // Caso B: Luna presente en mismo grupo -> comparten jaula (1 compañero)
    db.prepare(
      `INSERT INTO dog_kennel_assignments (id, dog_id, kennel_id, assigned_at, assigned_by, created_at, updated_at)
       VALUES ('ka-luna-1', 'dog-luna', 'ken-1', ?, 'u-mgr', ?, ?)`,
    ).run(NOW, NOW, NOW)
    assert.equal(getCohabitationInfo(db, 'dog-thor').active_companions_count, 1)
    assert.equal(getCohabitationInfo(db, 'dog-luna').active_companions_count, 1)

    // Caso D: Max presente en mismo grupo -> cada uno tiene 2 compañeros
    db.prepare(
      `INSERT INTO dog_kennel_assignments (id, dog_id, kennel_id, assigned_at, assigned_by, created_at, updated_at)
       VALUES ('ka-max-1', 'dog-max', 'ken-1', ?, 'u-mgr', ?, ?)`,
    ).run(NOW, NOW, NOW)
    assert.equal(getCohabitationInfo(db, 'dog-thor').active_companions_count, 2)
    assert.equal(getCohabitationInfo(db, 'dog-luna').active_companions_count, 2)
    assert.equal(getCohabitationInfo(db, 'dog-max').active_companions_count, 2)

    // Reasignar Max a ken-2 cerrando asignación anterior (conservando histórico)
    db.prepare(
      `UPDATE dog_kennel_assignments SET ended_at = '2026-01-10T10:00:00Z' WHERE id = 'ka-max-1'`,
    ).run()
    db.prepare(
      `INSERT INTO dog_kennel_assignments (id, dog_id, kennel_id, assigned_at, assigned_by, created_at, updated_at)
       VALUES ('ka-max-2', 'dog-max', 'ken-2', '2026-01-10T10:00:00Z', 'u-mgr', ?, ?)`,
    ).run(NOW, NOW)
    assert.equal(getCohabitationInfo(db, 'dog-thor').active_companions_count, 1)

    // Caso C: Luna abandona el centro y se cierra su asignación -> Thor vuelve a vivir solo
    db.prepare(
      `UPDATE dog_kennel_assignments SET ended_at = '2026-01-12T10:00:00Z' WHERE id = 'ka-luna-1'`,
    ).run()
    assert.equal(getCohabitationInfo(db, 'dog-thor').active_companions_count, 0)

    // Negativas: jaulas y asignaciones
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO kennels (id, code, name, created_at, updated_at)
             VALUES ('k-dup', 'GRP-A01', 'Otra', ?, ?)`,
          )
          .run(NOW, NOW),
      /UNIQUE constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO kennels (id, code, name, created_at, updated_at)
             VALUES ('k-empty-code', '  ', 'Otra', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO kennels (id, code, name, created_at, updated_at)
             VALUES ('k-empty-name', 'GRP-C', '  ', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO kennels (id, code, name, is_active, created_at, updated_at)
             VALUES ('k-bad-bool', 'GRP-D', 'D', 2, ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_kennel_assignments (id, dog_id, kennel_id, assigned_at, assigned_by, created_at, updated_at)
             VALUES ('ka-no-dog', 'dog-none', 'ken-1', ?, 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW, NOW),
      /FOREIGN KEY constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_kennel_assignments (id, dog_id, kennel_id, assigned_at, assigned_by, created_at, updated_at)
             VALUES ('ka-no-ken', 'dog-luna', 'ken-none', ?, 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW, NOW),
      /FOREIGN KEY constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_kennel_assignments (id, dog_id, kennel_id, assigned_at, assigned_by, created_at, updated_at)
             VALUES ('ka-no-usr', 'dog-luna', 'ken-1', ?, 'u-none', ?, ?)`,
          )
          .run(NOW, NOW, NOW),
      /FOREIGN KEY constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_kennel_assignments (id, dog_id, kennel_id, assigned_at, assigned_by, created_at, updated_at)
             VALUES ('ka-two-active', 'dog-thor', 'ken-2', ?, 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW, NOW),
      /UNIQUE constraint failed/,
    )
    assertSqliteError(
      () =>
        db
          .prepare(
            `INSERT INTO dog_kennel_assignments (id, dog_id, kennel_id, assigned_at, ended_at, assigned_by, created_at, updated_at)
             VALUES ('ka-bad-dt', 'dog-luna', 'ken-2', '2026-05-01T10:00:00Z', '2026-01-01T10:00:00Z', 'u-mgr', ?, ?)`,
          )
          .run(NOW, NOW),
      /CHECK constraint failed/,
    )
    assertSqliteError(
      () => db.prepare('DELETE FROM kennels WHERE id = ?').run('ken-1'),
      /FOREIGN KEY constraint failed/,
    )
    assertSqliteError(
      () => db.prepare('DELETE FROM dogs WHERE id = ?').run('dog-thor'),
      /FOREIGN KEY constraint failed/,
    )

    assertIntegrityPragmas(db)
  })
})
