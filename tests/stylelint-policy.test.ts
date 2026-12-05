import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, it } from 'node:test'

const req = createRequire(join(process.cwd(), 'frontend', 'package.json'))
const stylelintUrl = pathToFileURL(req.resolve('stylelint')).href
const configUrl = pathToFileURL(
  join(process.cwd(), 'frontend', 'stylelint.config.mjs'),
).href

const stylelint = (await import(stylelintUrl)).default
const config = (await import(configUrl)).default

async function lintCss(code: string) {
  return stylelint.lint({
    code,
    config,
    configBasedir: join(process.cwd(), 'frontend'),
  })
}

describe('Política CSS con Stylelint (8 casos de validación)', () => {
  it('Caso 1: acepta CSS válido', async () => {
    const res = await lintCss('.card {\n  padding: 1rem;\n  border-radius: 0.5rem;\n}\n')
    assert.equal(res.errored, false)
  })

  it('Caso 2: rechaza declaraciones !important', async () => {
    const res = await lintCss('.card {\n  color: red !important;\n}\n')
    assert.equal(res.errored, true)
    assert.ok(res.results[0].warnings.some((w: { rule: string }) => w.rule === 'declaration-no-important'))
  })

  it('Caso 3: rechaza selectores duplicados dentro del mismo contexto', async () => {
    const res = await lintCss('.card {\n  padding: 1rem;\n}\n\n.card {\n  margin: 1rem;\n}\n')
    assert.equal(res.errored, true)
    assert.ok(res.results[0].warnings.some((w: { rule: string }) => w.rule === 'no-duplicate-selectors'))
  })

  it('Caso 4: rechaza propiedades duplicadas injustificadas', async () => {
    const res = await lintCss('.card {\n  padding: 1rem;\n  padding: 2rem;\n}\n')
    assert.equal(res.errored, true)
    assert.ok(
      res.results[0].warnings.some(
        (w: { rule: string }) => w.rule === 'declaration-block-no-duplicate-properties',
      ),
    )
  })

  it('Caso 5: rechaza bloques CSS vacíos', async () => {
    const res = await lintCss('.empty-block {}\n')
    assert.equal(res.errored, true)
    assert.ok(res.results[0].warnings.some((w: { rule: string }) => w.rule === 'block-no-empty'))
  })

  it('Caso 6: rechaza colores hexadecimales inválidos', async () => {
    const res = await lintCss('.card {\n  color: #12345;\n}\n')
    assert.equal(res.errored, true)
    assert.ok(res.results[0].warnings.some((w: { rule: string }) => w.rule === 'color-no-invalid-hex'))
  })

  it('Caso 7: rechaza selectores con especificidad excesiva (> 0,3,0)', async () => {
    const res = await lintCss('.a .b .c .d {\n  color: inherit;\n}\n')
    assert.equal(res.errored, true)
    assert.ok(res.results[0].warnings.some((w: { rule: string }) => w.rule === 'selector-max-specificity'))
  })

  it('Caso 8: acepta CSS Module con variables CSS, hover, focus-visible y media queries', async () => {
    const css = `
.button {
  background-color: var(--color-action-primary);
  color: var(--color-text-inverse);
}

.button:hover {
  background-color: var(--color-action-primary-hover);
}

.button:focus-visible {
  outline: 2px solid var(--color-focus-ring);
}

@media (min-width: 48rem) {
  .button {
    padding-inline: 1.5rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .button {
    transition: none;
  }
}
`
    const res = await lintCss(css)
    assert.equal(res.errored, false)
  })
})
