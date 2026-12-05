import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { createInterface } from 'node:readline/promises'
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
} from './lib/demo-manager.mjs'

const rootDir = process.cwd()
const MANIFEST_PATH = join(rootDir, 'local-data', 'manifests', '2026-12-05_dev_load_manifest.json')
const BACKUPS_DIR = join(rootDir, 'local-data', 'backups')

const SEED_PATHS = {
  '001_demo_members.sql': join(rootDir, 'backend', 'seeds', 'dev', '001_demo_members.sql'),
  '003_demo_members_extended.sql': join(rootDir, 'backend', 'seeds', 'dev', '003_demo_members_extended.sql'),
  '002_demo_dogs.sql': join(rootDir, 'local-data', 'seeds', '002_demo_dogs.sql'),
}

async function askConfirmation(promptText) {
  if (!process.stdin.isTTY) {
    return false
  }
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  try {
    const answer = await rl.question(`${promptText} [escribe 'SI' para confirmar]: `)
    return answer.trim() === 'SI'
  } finally {
    rl.close()
  }
}

function loadManifestOrThrow() {
  if (!existsSync(MANIFEST_PATH)) {
    throw new Error(`No existe el manifiesto requerido en: ${MANIFEST_PATH}`)
  }
  const manifest = JSON.parse(readFileSync(MANIFEST_PATH, 'utf8'))
  const check = validateManifest(manifest)
  if (!check.valid) {
    throw new Error(`Manifiesto inválido: ${check.errors.join('; ')}`)
  }
  return manifest
}

async function main() {
  const [, , command, ...flags] = process.argv
  validateCliArgs([command ?? '', ...flags])

  const env = validateWranglerDevConfig(rootDir)
  if (!existsSync(env.sqlitePath)) {
    throw new Error(`No existe la base de datos local persistente en ${env.sqlitePath}`)
  }

  const manifest = loadManifestOrThrow()
  const seedCheck = checkSeedFiles(SEED_PATHS)

  if (command === 'status') {
    const db = new DatabaseSync(env.sqlitePath, { readOnly: true })
    try {
      const status = computeStatus(db, manifest, env)
      console.log('=== ESTADO D1 DEV LOCAL (SOLO LECTURA) ===')
      console.log(`Entorno: ${status.environment} | Base: ${status.databaseName}`)
      console.log(`Ruta persistente: ${status.sqlitePath}`)
      console.log(`Migraciones aplicadas (${status.migrationsApplied.length}): ${status.migrationsApplied.join(', ')}`)
      console.log(`Manifiesto: ${status.executionId} (válido=${status.manifestValid})`)
      console.log(`Seeds disponibles: ${seedCheck.ok ? 'todos (001, 003, 002)' : `faltan: ${seedCheck.missing.map((m) => m.label).join(', ')}`}`)
      console.log(`Clasificación: ${status.classificationLabel}`)
      console.log(`Registros totales funcionales: ${status.totalRecords} | Demo presentes: ${status.totalDemoPresent}/${status.totalDemoExpected} | Ajenos/Config: ${status.totalNonDemo}`)
      console.log('Conteo por tabla:', JSON.stringify(status.counts))
      if (status.collisions.length > 0) {
        console.log('Colisiones detectadas:', JSON.stringify(status.collisions))
      }
    } finally {
      db.close()
    }
    return
  }

  if (command === 'load') {
    const isDryRun = flags.includes('--dry-run')
    const hasConfirmFlag = flags.includes('--confirm')
    if (!seedCheck.ok) {
      throw new Error(
        `No puede ejecutarse la carga completa porque faltan seeds requeridos: ${seedCheck.missing.map((m) => m.path).join(', ')}.`,
      )
    }

    const dbRead = new DatabaseSync(env.sqlitePath, { readOnly: true })
    let status
    try {
      status = computeStatus(dbRead, manifest, env)
    } finally {
      dbRead.close()
    }

    console.log('=== CARGA DEMO EN D1 DEV LOCAL ===')
    console.log(`Clasificación actual: ${status.classificationLabel}`)
    if (status.classification === 'B' || status.classification === 'D') {
      console.log('Los datos demo ya están completamente cargados y son compatibles. No se realizan escrituras.')
      return
    }
    if (isDryRun) {
      console.log('[DRY-RUN] Validaciones previas superadas. Se cargarían 001 -> 003 -> 002 sin modificar D1 DEV.')
      return
    }

    const confirmed = hasConfirmFlag || (await askConfirmation('Se creará copia de seguridad y se cargarán los seeds demo en D1 DEV local.'))
    if (!confirmed) {
      console.log('Carga cancelada por falta de confirmación explícita (usa --confirm o confirma interactivamente).')
      process.exitCode = 1
      return
    }

    const backup = createConsistentBackup(env.sqlitePath, BACKUPS_DIR, 'pre_load')
    console.log(`Copia de seguridad creada en: ${backup.destDir}`)

    const seedSqls = [
      readFileSync(SEED_PATHS['001_demo_members.sql'], 'utf8'),
      readFileSync(SEED_PATHS['003_demo_members_extended.sql'], 'utf8'),
      readFileSync(SEED_PATHS['002_demo_dogs.sql'], 'utf8'),
    ]
    const dbWrite = new DatabaseSync(env.sqlitePath, { readOnly: false })
    try {
      const res = executeLoad(dbWrite, manifest, seedSqls, { ...env, dryRun: false })
      console.log(`Carga completada. Registros totales funcionales: ${res.postStatus.totalRecords}`)
    } finally {
      dbWrite.close()
    }
    return
  }

  if (command === 'clean') {
    const isExecute = flags.includes('--execute')
    const hasConfirmFlag = flags.includes('--confirm')

    const dbRead = new DatabaseSync(env.sqlitePath, { readOnly: true })
    let preview
    try {
      preview = planClean(dbRead, manifest, env)
    } finally {
      dbRead.close()
    }

    console.log(`=== LIMPIEZA SELECTIVA DEMO D1 DEV (${isExecute ? 'EJECUCIÓN' : 'DRY-RUN / PREVISUALIZACIÓN'}) ===`)
    console.log(`Entorno: ${preview.status.environment} | Base: ${preview.status.databaseName} | Manifiesto: ${preview.status.executionId}`)
    console.log(`Registros demo a eliminar: ${preview.totalToDelete} | Configuración conservada: activities=${preview.preservedConfig.volunteer_activities}, fees=${preview.preservedConfig.membership_fees}, audit_logs=${preview.preservedConfig.audit_logs}`)
    console.log('Detalle por tabla:', JSON.stringify(preview.plan))

    if (preview.blockers.length > 0) {
      console.log('BLOQUEOS DETECTADOS (dependencias externas/auditoría):', JSON.stringify(preview.blockers))
    }

    if (!isExecute) {
      console.log('[DRY-RUN] Sin cambios en D1 DEV. Para ejecutar limpieza real usa: npm run db:demo:clean -- --execute --confirm')
      return
    }

    if (preview.blockers.length > 0) {
      throw new Error('Existen dependencias externas o de auditoría que impiden una limpieza segura.')
    }

    const confirmed = hasConfirmFlag || (await askConfirmation('ATENCIÓN: Se eliminarán únicamente los registros demo del manifiesto en D1 DEV local.'))
    if (!confirmed) {
      console.log('Limpieza cancelada por falta de confirmación explícita (usa --execute --confirm).')
      process.exitCode = 1
      return
    }

    const backup = createConsistentBackup(env.sqlitePath, BACKUPS_DIR, 'pre_clean')
    console.log(`Copia de seguridad previa creada en: ${backup.destDir}`)

    const dbWrite = new DatabaseSync(env.sqlitePath, { readOnly: false })
    try {
      const res = executeClean(dbWrite, manifest, { ...env, dryRun: false })
      console.log('Limpieza completada. Eliminados por tabla:', JSON.stringify(res.deletedByTable))
      console.log(`Estado posterior: ${res.postStatus.classificationLabel} (total=${res.postStatus.totalRecords})`)
    } finally {
      dbWrite.close()
    }
    return
  }

  throw new Error(`Comando no reconocido: '${command}'. Uso: node scripts/db-demo.mjs <status|load|clean>`)
}

main().catch((err) => {
  console.error('[ERROR]', err.message)
  process.exit(1)
})
