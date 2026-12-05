import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, it } from 'node:test'
import { auditFrontendCssPolicy } from '../scripts/check-css-policy.mjs'

function withTempSrc(files: Record<string, string>, fn: (srcDir: string) => void) {
  const root = mkdtempSync(join(tmpdir(), 'voluntacaad-css-policy-'))
  try {
    for (const [rel, content] of Object.entries(files)) {
      const full = join(root, rel)
      mkdirSync(join(full, '..'), { recursive: true })
      writeFileSync(full, content, 'utf8')
    }
    fn(root)
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

describe('Control complementario de política CSS (check-css-policy.mjs)', () => {
  it('acepta CSS con tokens válido y comentarios que mencionan reglas prohibidas', () => {
    withTempSrc(
      {
        'Card.module.css': `
          /* Este comentario menciona !important y #ffffff sin ser código real */
          .card {
            color: var(--color-text);
            background-color: var(--color-surface);
          }
        `,
        'Card.tsx': `
          // En comentarios podemos mencionar style={{ color: 'red' }} sin falso positivo
          export function Card() {
            return <div className="card">OK</div>
          }
        `,
      },
      (srcDir) => {
        const findings = auditFrontendCssPolicy(srcDir)
        assert.equal(findings.length, 0)
      },
    )
  })

  it('permite colores hexadecimales dentro de tokens.css pero los rechaza fuera de tokens.css', () => {
    withTempSrc(
      {
        'styles/tokens.css': ':root { --color-text: #493b32; }',
        'Button.module.css': '.btn { color: #493b32; }',
      },
      (srcDir) => {
        // Nota: auditFrontendCssPolicy usa relative(process.cwd(), file), así que comprobamos
        // que en el árbol real frontend/src/styles/tokens.css está permitido y un CSS externo falla
        const findings = auditFrontendCssPolicy(srcDir)
        assert.ok(findings.some((f) => f.rule === 'no-hardcoded-hex-outside-tokens' && f.file.endsWith('Button.module.css')))
      },
    )
    // En el proyecto real, tokens.css no produce hallazgos
    const realFindings = auditFrontendCssPolicy()
    assert.equal(realFindings.length, 0)
  })

  it('detecta !important, stylelint-disable y estilos inline estáticos en TSX', () => {
    withTempSrc(
      {
        'Bad.module.css': `
          /* stylelint-disable */
          .bad { color: var(--color-text) !important; }
        `,
        'Bad.tsx': `
          export function Bad() {
            return <div style={{ marginTop: '1rem' }}>Bad</div>
          }
        `,
      },
      (srcDir) => {
        const findings = auditFrontendCssPolicy(srcDir)
        assert.ok(findings.some((f) => f.rule === 'no-stylelint-disable'))
        assert.ok(findings.some((f) => f.rule === 'no-important'))
        assert.ok(findings.some((f) => f.rule === 'no-static-inline-style'))
      },
    )
  })
})
