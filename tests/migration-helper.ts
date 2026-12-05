import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

const MIGRATIONS_DIR = join(process.cwd(), 'backend', 'migrations')

export function createInMemoryDatabase(migrationFiles: string[]): DatabaseSync {
  const db = new DatabaseSync(':memory:')
  db.exec('PRAGMA foreign_keys = ON;')

  for (const file of migrationFiles) {
    const sql = readFileSync(join(MIGRATIONS_DIR, file), 'utf8')
    db.exec(sql)
  }

  return db
}

export function assertSqliteError(fn: () => void, expectedPattern: RegExp): void {
  assert.throws(fn, (error: unknown) => {
    assert.ok(error instanceof Error)
    assert.match(error.message, expectedPattern)
    return true
  })
}

export function getTableNames(db: DatabaseSync): string[] {
  const rows = db
    .prepare(
      `SELECT name FROM sqlite_master
       WHERE type = 'table' AND name NOT LIKE 'sqlite_%'
       ORDER BY name`,
    )
    .all() as Array<{ name: string }>
  return rows.map((row) => row.name)
}

export function assertIntegrityPragmas(db: DatabaseSync): void {
  const fkErrors = db.prepare('PRAGMA foreign_key_check;').all()
  assert.deepEqual(fkErrors, [])

  const integrity = db.prepare('PRAGMA integrity_check;').get() as {
    integrity_check: string
  }
  assert.equal(integrity.integrity_check, 'ok')
}
