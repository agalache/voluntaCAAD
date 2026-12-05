import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

const ROOT = process.cwd()
const SRC_DIR = join(ROOT, 'frontend', 'src')
const TOKEN_FILES = new Set(['frontend/src/styles/tokens.css'])

function walk(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      walk(full, acc)
    } else {
      acc.push(full)
    }
  }
  return acc
}

function stripCssComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, '')
}

function stripTsComments(text) {
  return text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1')
}

export function auditFrontendCssPolicy(srcDir = SRC_DIR) {
  const files = walk(srcDir)
  const findings = []

  for (const file of files) {
    const rel = relative(ROOT, file).replace(/\\/g, '/')
    const raw = readFileSync(file, 'utf8')

    if (rel.endsWith('.css')) {
      if (/stylelint-disable/i.test(raw)) {
        findings.push({ file: rel, rule: 'no-stylelint-disable', detail: 'Directiva stylelint-disable detectada' })
      }
      const clean = stripCssComments(raw)
      if (/!important\b/i.test(clean)) {
        findings.push({ file: rel, rule: 'no-important', detail: 'Declaración !important detectada' })
      }
      if (!TOKEN_FILES.has(rel)) {
        const hexes = clean.match(/#[0-9a-fA-F]{3,8}\b/g) ?? []
        if (hexes.length > 0) {
          findings.push({
            file: rel,
            rule: 'no-hardcoded-hex-outside-tokens',
            detail: `Colores hex literales fuera de tokens.css: ${[...new Set(hexes)].join(', ')}`,
          })
        }
      }
    } else if (rel.endsWith('.tsx')) {
      const clean = stripTsComments(raw)
      if (/\bstyle=\{\{/.test(clean)) {
        findings.push({
          file: rel,
          rule: 'no-static-inline-style',
          detail: 'Posible estilo inline style={{...}} en TSX',
        })
      }
    }
  }

  return findings
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const findings = auditFrontendCssPolicy()
  if (findings.length === 0) {
    console.log('Política CSS complementaria: 0 incumplimientos.')
  } else {
    console.log(`Política CSS complementaria: ${findings.length} avisos/incumplimientos:`)
    for (const f of findings) {
      console.log(`  - [${f.rule}] ${f.file}: ${f.detail}`)
    }
    process.exitCode = 1
  }
}
