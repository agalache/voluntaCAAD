import { existsSync, mkdirSync, readFileSync, copyFileSync, readdirSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

export const EXPECTED_MIGRATIONS = [
  '0001_members_users.sql',
  '0002_memberships_activities.sql',
  '0003_dogs.sql',
  '0004_dog_health_kennels.sql',
  '0005_audit.sql',
]

export const FUNCTIONAL_TABLES = [
  'members',
  'users',
  'membership_fees',
  'membership_payments',
  'volunteer_activities',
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

export const CLEAN_DELETION_ORDER = [
  'dog_kennel_assignments',
  'dog_restrictions',
  'dog_pathologies',
  'dog_status_history',
  'dog_stays',
  'dog_references',
  'kennels',
  'dogs',
  'gpp_licenses',
  'member_activities',
  'membership_payments',
  'users',
  'members',
]

export const DEFAULT_D1_SQLITE_REL =
  'backend/.wrangler/state/v3/d1/miniflare-D1DatabaseObject/9ba2b04bf514d9facfd57ed57d849e77241a7adc99d1c1545d06688b43d84248.sqlite'

export const FORBIDDEN_CLI_FLAGS = [
  '--remote',
  '--env',
  '--database',
  '--persist-to',
  '--config',
  'staging',
  'production',
  'voluntacaad-pre',
  'voluntacaad-pro',
]

export function validateCliArgs(argv) {
  for (const arg of argv) {
    const lower = String(arg).toLowerCase()
    for (const forbidden of FORBIDDEN_CLI_FLAGS) {
      if (lower === forbidden || lower.startsWith(`${forbidden}=`)) {
        throw new Error(
          `Parámetro prohibido por protección de entorno: '${arg}'. Solo se permite operar sobre voluntacaad-dev en local.`,
        )
      }
    }
  }
}

export function stripJsonComments(raw) {
  return raw
    .split('\n')
    .filter((line) => !line.trim().startsWith('//'))
    .join('\n')
}

export function validateWranglerDevConfig(rootDir = process.cwd()) {
  const wranglerPath = join(rootDir, 'backend', 'wrangler.jsonc')
  if (!existsSync(wranglerPath)) {
    throw new Error(`No existe backend/wrangler.jsonc en ${rootDir}`)
  }
  const parsed = JSON.parse(stripJsonComments(readFileSync(wranglerPath, 'utf8')))
  if (parsed.name !== 'voluntacaad-dev') {
    throw new Error(`Nombre de worker inesperado en wrangler.jsonc: ${parsed.name}`)
  }
  const db = parsed.d1_databases?.[0]
  if (!db || db.binding !== 'DB' || db.database_name !== 'voluntacaad-dev') {
    throw new Error('Configuración D1 inválida en backend/wrangler.jsonc (se esperaba binding DB y voluntacaad-dev).')
  }
  return {
    wranglerPath,
    environment: parsed.vars?.ENVIRONMENT ?? 'development',
    databaseName: db.database_name,
    binding: db.binding,
    sqlitePath: resolve(rootDir, DEFAULT_D1_SQLITE_REL),
  }
}

export function validateManifest(manifest) {
  const errors = []
  if (!manifest || typeof manifest !== 'object') {
    return { valid: false, errors: ['Manifiesto vacío o no es un objeto JSON.'] }
  }
  if (!manifest.execution_id || typeof manifest.execution_id !== 'string') {
    errors.push('Falta execution_id válido en el manifiesto.')
  }
  if (manifest.target_database !== 'voluntacaad-dev') {
    errors.push(`target_database inválido: ${manifest.target_database} (esperado voluntacaad-dev).`)
  }
  if (!manifest.groups?.initial_configuration || !manifest.groups?.demo_members || !manifest.groups?.demo_dogs) {
    errors.push('Faltan grupos requeridos (initial_configuration, demo_members, demo_dogs).')
    return { valid: false, errors }
  }

  const initActs = manifest.groups.initial_configuration.volunteer_activities ?? []
  const initFees = manifest.groups.initial_configuration.membership_fees ?? []
  if (initActs.length !== 4 || initFees.length !== 2) {
    errors.push('Configuración inicial del manifiesto debe contener 4 actividades y 2 cuotas.')
  }

  const demoIds = new Set()
  for (const groupName of ['demo_members', 'demo_dogs']) {
    const grp = manifest.groups[groupName]
    for (const [table, ids] of Object.entries(grp)) {
      if (!Array.isArray(ids)) {
        errors.push(`Lista inválida en ${groupName}.${table}.`)
        continue
      }
      const seen = new Set()
      for (const id of ids) {
        if (typeof id !== 'string' || id.trim().length === 0) {
          errors.push(`ID inválido en ${groupName}.${table}: ${String(id)}`)
        } else if (seen.has(id) || demoIds.has(id)) {
          errors.push(`ID duplicado en manifiesto (${table}): ${id}`)
        }
        seen.add(id)
        demoIds.add(id)
      }
      if (manifest.counts_by_table && manifest.counts_by_table[table] !== ids.length) {
        errors.push(`Desajuste counts_by_table[${table}]: esperado ${ids.length}, indicado ${manifest.counts_by_table[table]}.`)
      }
    }
  }

  // Asegurar que configuración inicial no está en demoIds
  for (const id of initActs) {
    if (demoIds.has(id)) {
      errors.push(`ID de configuración inicial incluido indebidamente en demo: ${id}`)
    }
  }

  return { valid: errors.length === 0, errors }
}

export function getDemoIdsMap(manifest) {
  return {
    ...manifest.groups.demo_members,
    ...manifest.groups.demo_dogs,
  }
}

export function createConsistentBackup(sqlitePath, backupRootDir, label = 'backup') {
  if (!existsSync(sqlitePath)) {
    throw new Error(`No se encuentra el archivo SQLite origen para respaldo: ${sqlitePath}`)
  }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const destDir = join(backupRootDir, `${stamp}_${label}`)
  mkdirSync(destDir, { recursive: true })

  const db = new DatabaseSync(sqlitePath, { readOnly: false })
  try {
    const snapPath = join(destDir, 'voluntacaad-dev-snapshot.sqlite')
    db.exec(`VACUUM INTO '${snapPath.replace(/'/g, "''")}'`)
    const check = db.prepare('PRAGMA integrity_check').get()
    if (check?.integrity_check !== 'ok') {
      throw new Error(`La verificación de integridad falló durante la copia: ${JSON.stringify(check)}`)
    }
  } finally {
    db.close()
  }

  const srcDir = resolve(sqlitePath, '..')
  const stateBackupDir = join(destDir, 'miniflare-D1DatabaseObject')
  mkdirSync(stateBackupDir, { recursive: true })
  for (const f of readdirSync(srcDir)) {
    const fullSrc = join(srcDir, f)
    if (statSync(fullSrc).isFile()) {
      copyFileSync(fullSrc, join(stateBackupDir, f))
    }
  }

  return { destDir, snapshotPath: join(destDir, 'voluntacaad-dev-snapshot.sqlite') }
}

function placeholders(count) {
  return Array.from({ length: count }, () => '?').join(', ')
}

export function computeStatus(db, manifest, options = {}) {
  const manifestCheck = validateManifest(manifest)
  const migrations = db
    .prepare('SELECT name FROM d1_migrations ORDER BY id')
    .all()
    .map((r) => r.name)

  const missingMigrations = EXPECTED_MIGRATIONS.filter((m) => !migrations.includes(m))

  const counts = {}
  let totalRecords = 0
  for (const t of FUNCTIONAL_TABLES) {
    const c = db.prepare(`SELECT COUNT(*) AS c FROM ${t}`).get().c
    counts[t] = c
    totalRecords += c
  }

  const demoMap = getDemoIdsMap(manifest)
  const demoPresentByTable = {}
  const demoMissingByTable = {}
  const nonDemoByTable = {}
  let totalDemoExpected = 0
  let totalDemoPresent = 0
  let totalNonDemo = 0

  for (const [table, ids] of Object.entries(demoMap)) {
    totalDemoExpected += ids.length
    if (ids.length === 0) {
      demoPresentByTable[table] = 0
      demoMissingByTable[table] = 0
      nonDemoByTable[table] = counts[table] ?? 0
      totalNonDemo += nonDemoByTable[table]
      continue
    }
    const existingRows = db
      .prepare(`SELECT id FROM ${table} WHERE id IN (${placeholders(ids.length)})`)
      .all(...ids)
    const presentSet = new Set(existingRows.map((r) => r.id))
    demoPresentByTable[table] = presentSet.size
    demoMissingByTable[table] = ids.length - presentSet.size
    nonDemoByTable[table] = (counts[table] ?? 0) - presentSet.size
    totalDemoPresent += presentSet.size
    totalNonDemo += nonDemoByTable[table]
  }

  // Configuración inicial y auditoría fuera de demoMap
  const initActs = manifest.groups.initial_configuration.volunteer_activities
  const initFees = manifest.groups.initial_configuration.membership_fees
  const initActsPresent = db
    .prepare(`SELECT COUNT(*) AS c FROM volunteer_activities WHERE id IN (${placeholders(initActs.length)})`)
    .get(...initActs).c
  const initFeesPresent = db
    .prepare(`SELECT COUNT(*) AS c FROM membership_fees WHERE year IN (${placeholders(initFees.length)})`)
    .get(...initFees).c

  nonDemoByTable.volunteer_activities = counts.volunteer_activities - initActsPresent
  nonDemoByTable.membership_fees = counts.membership_fees - initFeesPresent
  nonDemoByTable.audit_logs = counts.audit_logs
  totalNonDemo += nonDemoByTable.volunteer_activities + nonDemoByTable.membership_fees + nonDemoByTable.audit_logs

  const collisions = []
  // Detección de colisiones si hay filas no-demo usando claves reservadas (números de socio 90001..90080, correos @example.com demo)
  if (totalDemoPresent < totalDemoExpected && counts.members > 0) {
    const demoMemberIds = new Set(demoMap.members ?? [])
    const reservedNumRows = db
      .prepare('SELECT id, membership_number FROM members WHERE membership_number BETWEEN 90001 AND 90080')
      .all()
    for (const r of reservedNumRows) {
      if (!demoMemberIds.has(r.id)) {
        collisions.push({ table: 'members', field: 'membership_number', value: r.membership_number, existingId: r.id })
      }
    }
  }

  // Verificar si un registro con UUID demo fue modificado en campos clave (ej. membership_number fuera de rango demo)
  const demoMemberIds = demoMap.members ?? []
  if (demoMemberIds.length > 0) {
    const badDemoMembers = db
      .prepare(
        `SELECT id, membership_number FROM members WHERE id IN (${placeholders(demoMemberIds.length)}) AND (membership_number < 90001 OR membership_number > 90080)`,
      )
      .all(...demoMemberIds)
    for (const r of badDemoMembers) {
      collisions.push({ table: 'members', field: 'id_identity_mismatch', value: r.membership_number, existingId: r.id })
    }
  }

  let classification
  if (!manifestCheck.valid || missingMigrations.length > 0 || collisions.length > 0 || initActsPresent !== 4 || initFeesPresent !== 2) {
    classification = 'E'
  } else if (totalDemoPresent === 0) {
    classification = 'A'
  } else if (totalDemoPresent < totalDemoExpected) {
    classification = 'C'
  } else if (totalNonDemo > 0) {
    classification = 'D'
  } else {
    classification = 'B'
  }

  const labels = {
    A: 'A. Base de datos sin demo',
    B: 'B. Demo completamente cargada',
    C: 'C. Demo parcialmente cargada',
    D: 'D. Base de datos con datos adicionales',
    E: 'E. Estado incompatible o ambiguo',
  }

  return {
    environment: options.environment ?? 'development',
    databaseName: options.databaseName ?? 'voluntacaad-dev',
    sqlitePath: options.sqlitePath ?? 'in-memory',
    migrationsApplied: migrations,
    missingMigrations,
    manifestValid: manifestCheck.valid,
    manifestErrors: manifestCheck.errors,
    executionId: manifest.execution_id,
    counts,
    totalRecords,
    totalDemoExpected,
    totalDemoPresent,
    totalNonDemo,
    demoPresentByTable,
    demoMissingByTable,
    nonDemoByTable,
    collisions,
    classification,
    classificationLabel: labels[classification],
  }
}

export function findExternalDependencies(db, manifest) {
  const demoMap = getDemoIdsMap(manifest)
  const blockers = []

  const checkFk = (table, fkCol, targetKey, label) => {
    const targetIds = demoMap[targetKey] ?? []
    const ownDemoIds = new Set(demoMap[table] ?? [])
    if (targetIds.length === 0) return
    const rows = db
      .prepare(`SELECT id, ${fkCol} AS fk FROM ${table} WHERE ${fkCol} IN (${placeholders(targetIds.length)})`)
      .all(...targetIds)
    for (const r of rows) {
      if (!ownDemoIds.has(r.id)) {
        blockers.push({ table, recordId: r.id, column: fkCol, referencesDemoId: r.fk, reason: label })
      }
    }
  }

  // Dependencias desde tablas de datos hacia registros demo
  checkFk('dog_kennel_assignments', 'dog_id', 'dogs', 'Asignación de jaula ajena apunta a perro demo')
  checkFk('dog_kennel_assignments', 'kennel_id', 'kennels', 'Asignación de jaula ajena apunta a kennel demo')
  checkFk('dog_kennel_assignments', 'assigned_by', 'users', 'Asignación de jaula ajena creada por usuario demo')
  checkFk('dog_restrictions', 'dog_id', 'dogs', 'Restricción ajena apunta a perro demo')
  checkFk('dog_restrictions', 'registered_by', 'users', 'Restricción ajena creada por usuario demo')
  checkFk('dog_pathologies', 'dog_id', 'dogs', 'Patología ajena apunta a perro demo')
  checkFk('dog_pathologies', 'registered_by', 'users', 'Patología ajena creada por usuario demo')
  checkFk('dog_status_history', 'dog_id', 'dogs', 'Histórico de estado ajeno apunta a perro demo')
  checkFk('dog_status_history', 'changed_by', 'users', 'Histórico de estado ajeno creado por usuario demo')
  checkFk('dog_stays', 'dog_id', 'dogs', 'Estancia ajena apunta a perro demo')
  checkFk('dog_stays', 'registered_by', 'users', 'Estancia ajena registrada por usuario demo')
  checkFk('dog_references', 'dog_id', 'dogs', 'Referencia ajena apunta a perro demo')
  checkFk('gpp_licenses', 'member_id', 'members', 'Licencia GPP ajena apunta a socio demo')
  checkFk('gpp_licenses', 'validated_by', 'users', 'Licencia GPP ajena validada por usuario demo')
  checkFk('member_activities', 'member_id', 'members', 'Actividad ajena apunta a socio demo')
  checkFk('member_activities', 'assigned_by', 'users', 'Actividad ajena asignada por usuario demo')
  checkFk('membership_payments', 'member_id', 'members', 'Pago ajeno apunta a socio demo')
  checkFk('membership_payments', 'registered_by', 'users', 'Pago ajeno registrado por usuario demo')
  checkFk('users', 'member_id', 'members', 'Usuario ajeno apunta a socio demo')

  // Auditoría que referencie usuarios demo o entidades demo
  const demoUsers = demoMap.users ?? []
  if (demoUsers.length > 0) {
    const auditUsers = db
      .prepare(`SELECT id, user_id FROM audit_logs WHERE user_id IN (${placeholders(demoUsers.length)})`)
      .all(...demoUsers)
    for (const r of auditUsers) {
      blockers.push({ table: 'audit_logs', recordId: r.id, column: 'user_id', referencesDemoId: r.user_id, reason: 'Registro de auditoría referencia a usuario demo' })
    }
  }
  const allDemoIds = Object.values(demoMap).flat()
  if (allDemoIds.length > 0) {
    const auditEntities = db
      .prepare(`SELECT id, entity_id FROM audit_logs WHERE entity_id IN (${placeholders(allDemoIds.length)})`)
      .all(...allDemoIds)
    for (const r of auditEntities) {
      blockers.push({ table: 'audit_logs', recordId: r.id, column: 'entity_id', referencesDemoId: r.entity_id, reason: 'Registro de auditoría referencia a entidad demo' })
    }
  }

  return blockers
}

export function planClean(db, manifest, options = {}) {
  const status = computeStatus(db, manifest, options)
  const blockers = findExternalDependencies(db, manifest)
  const demoMap = getDemoIdsMap(manifest)

  const plan = []
  let totalToDelete = 0
  for (const table of CLEAN_DELETION_ORDER) {
    const ids = demoMap[table] ?? []
    const toDelete = status.demoPresentByTable[table] ?? 0
    const preserved = (status.counts[table] ?? 0) - toDelete
    plan.push({ table, expectedDemoIds: ids.length, toDelete, preserved })
    totalToDelete += toDelete
  }

  return {
    status,
    blockers,
    canExecute: status.manifestValid && blockers.length === 0 && totalToDelete > 0,
    totalToDelete,
    plan,
    preservedConfig: {
      volunteer_activities: status.counts.volunteer_activities,
      membership_fees: status.counts.membership_fees,
      audit_logs: status.counts.audit_logs,
    },
  }
}

export function executeClean(db, manifest, options = {}) {
  const dryRun = options.dryRun !== false
  const preview = planClean(db, manifest, options)

  if (!preview.status.manifestValid) {
    throw new Error(`Manifiesto inválido: ${preview.status.manifestErrors.join('; ')}`)
  }
  if (preview.blockers.length > 0) {
    throw new Error(
      `Limpieza abortada: existen ${preview.blockers.length} dependencias externas/auditoría sobre registros demo (p. ej. ${preview.blockers[0].table}:${preview.blockers[0].recordId}).`,
    )
  }
  if (dryRun) {
    return { executed: false, dryRun: true, ...preview }
  }

  const demoMap = getDemoIdsMap(manifest)
  const deletedByTable = {}
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('BEGIN IMMEDIATE;')
  try {
    for (const table of CLEAN_DELETION_ORDER) {
      const ids = demoMap[table] ?? []
      if (ids.length === 0) {
        deletedByTable[table] = 0
        continue
      }
      const res = db
        .prepare(`DELETE FROM ${table} WHERE id IN (${placeholders(ids.length)})`)
        .run(...ids)
      deletedByTable[table] = Number(res.changes ?? 0)
    }
    const fkCheck = db.prepare('PRAGMA foreign_key_check').all()
    if (fkCheck.length > 0) {
      throw new Error(`PRAGMA foreign_key_check falló tras limpieza: ${JSON.stringify(fkCheck)}`)
    }
    db.exec('COMMIT;')
  } catch (err) {
    db.exec('ROLLBACK;')
    throw err
  }

  return { executed: true, dryRun: false, deletedByTable, postStatus: computeStatus(db, manifest, options) }
}

export function checkSeedFiles(seedPaths) {
  const missing = []
  for (const [label, p] of Object.entries(seedPaths)) {
    if (!existsSync(p)) {
      missing.push({ label, path: p })
    }
  }
  return { ok: missing.length === 0, missing }
}

export function executeLoad(db, manifest, seedSqls, options = {}) {
  const dryRun = options.dryRun === true
  const status = computeStatus(db, manifest, options)

  if (!status.manifestValid) {
    throw new Error(`Manifiesto inválido: ${status.manifestErrors.join('; ')}`)
  }
  if (status.missingMigrations.length > 0) {
    throw new Error(`Faltan migraciones aplicadas: ${status.missingMigrations.join(', ')}`)
  }
  if (status.classification === 'B' || status.classification === 'D') {
    return { executed: false, alreadyLoaded: true, dryRun, status }
  }
  if (status.classification === 'C' || status.classification === 'E') {
    throw new Error(
      `No se puede cargar en estado ${status.classificationLabel}. Colisiones: ${status.collisions.length}, presentes parciales: ${status.totalDemoPresent}/${status.totalDemoExpected}.`,
    )
  }
  if (dryRun) {
    return { executed: false, alreadyLoaded: false, dryRun: true, status }
  }

  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('BEGIN IMMEDIATE;')
  try {
    for (const sql of seedSqls) {
      db.exec(sql)
    }
    const fkCheck = db.prepare('PRAGMA foreign_key_check').all()
    if (fkCheck.length > 0) {
      throw new Error(`PRAGMA foreign_key_check falló tras carga: ${JSON.stringify(fkCheck)}`)
    }
    db.exec('COMMIT;')
  } catch (err) {
    db.exec('ROLLBACK;')
    throw err
  }

  return { executed: true, alreadyLoaded: false, dryRun: false, postStatus: computeStatus(db, manifest, options) }
}
