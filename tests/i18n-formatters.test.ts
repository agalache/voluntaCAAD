import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { describe, it } from 'node:test'

const req = createRequire(join(process.cwd(), 'frontend', 'package.json'))
const ts = req('typescript') as typeof import('typescript')

const moduleCache = new Map<string, Record<string, unknown>>()

function resolveLocalModule(fromDir: string, request: string): string {
  const base = resolve(fromDir, request)
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.json`,
    join(base, 'index.ts'),
  ]
  for (const candidate of candidates) {
    try {
      if (statSync(candidate).isFile()) {
        return candidate
      }
    } catch {
      // continuar
    }
  }
  return request
}

function loadModule(filePath: string): Record<string, unknown> {
  const normalized = resolve(filePath)
  if (moduleCache.has(normalized)) {
    return moduleCache.get(normalized)!
  }

  if (normalized.endsWith('.json')) {
    const parsed = JSON.parse(readFileSync(normalized, 'utf8')) as Record<string, unknown>
    moduleCache.set(normalized, parsed)
    return parsed
  }

  const source = readFileSync(normalized, 'utf8').replace(
    /\bimport\.meta\.env\b/g,
    '({ DEV: false })',
  )
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
    fileName: normalized,
  })

  const mod = { exports: {} as Record<string, unknown> }
  moduleCache.set(normalized, mod.exports)

  const localRequire = (request: string) => {
    if (request.startsWith('.')) {
      return loadModule(resolveLocalModule(dirname(normalized), request))
    }
    return req(request)
  }

  const fn = new Function('exports', 'require', 'module', transpiled.outputText)
  fn(mod.exports, localRequire, mod)
  moduleCache.set(normalized, mod.exports)
  return mod.exports
}

const {
  formatDate,
  formatDateTime,
  formatTime,
  formatWeekday,
  formatNumber,
  formatCurrency,
  formatCurrencyFromCents,
  formatPercentage,
  compareLocalizedStrings,
  MISSING_DISPLAY_VALUE,
} = loadModule(join(process.cwd(), 'frontend', 'src', 'i18n', 'index.ts')) as {
  formatDate: (v: string | null | undefined, lang: string, variant?: string) => string
  formatDateTime: (v: string | null | undefined, lang: string, variant?: string) => string
  formatTime: (v: string | null | undefined, lang: string) => string
  formatWeekday: (v: string | null | undefined, lang: string, variant?: string) => string
  formatNumber: (v: number | null | undefined, lang: string, opts?: Record<string, unknown>) => string
  formatCurrency: (v: number | null | undefined, lang: string) => string
  formatCurrencyFromCents: (v: number | null | undefined, lang: string) => string
  formatPercentage: (v: number | null | undefined, lang: string, opts?: Record<string, unknown>) => string
  compareLocalizedStrings: (a: string, b: string, lang: string) => number
  MISSING_DISPLAY_VALUE: string
}

function normalizeSpaces(value: string): string {
  return value.replace(/[\u00a0\u202f]/g, ' ')
}

describe('Formateadores localizados Intl (CA/ES)', () => {
  it('formatea fechas civiles YYYY-MM-DD en corto/largo y rechaza fechas inválidas o bisiestos falsos', () => {
    assert.equal(formatDate('2026-12-06', 'ca', 'short'), '06/12/2026')
    assert.equal(formatDate('2026-12-06', 'es', 'short'), '06/12/2026')
    assert.match(formatDate('2026-12-06', 'ca', 'long'), /6.*desembre.*2026/)
    assert.match(formatDate('2026-12-06', 'es', 'long'), /6.*diciembre.*2026/)
    assert.equal(formatDate('2024-02-29', 'ca', 'short'), '29/02/2024')

    for (const bad of [
      '2025-02-29',
      '2026-02-30',
      '2026-13-01',
      '2026-04-31',
      '0000-01-01',
      '06/12/2026',
      '2026-12-06T08:30:00Z',
      '',
      null,
      undefined,
    ]) {
      assert.equal(formatDate(bad, 'ca', 'short'), MISSING_DISPLAY_VALUE)
    }
  })

  it('preserva fechas civiles invariantes bajo múltiples zonas horarias en procesos aislados', () => {
    const formattersPath = join(process.cwd(), 'frontend', 'src', 'i18n', 'formatters.ts')
    const script = `
      const { readFileSync } = require('node:fs');
      const { join } = require('node:path');
      const { createRequire } = require('node:module');
      const req = createRequire(join(process.cwd(), 'frontend', 'package.json'));
      const ts = req('typescript');
      const load = (p) => {
        const src = readFileSync(p, 'utf8').replace(/\\bimport\\.meta\\.env\\b/g, '({ DEV: false })');
        const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
        const m = { exports: {} };
        const fn = new Function('exports', 'require', 'module', out);
        fn(m.exports, (r) => r.startsWith('.') ? load(require('node:path').resolve(require('node:path').dirname(p), r.endsWith('.json') ? r : r + '.ts')) : req(r), m);
        return m.exports;
      };
      const f = load(${JSON.stringify(formattersPath)});
      console.log(JSON.stringify({
        short: f.formatDate('2026-12-06', 'ca', 'short'),
        weekday: f.formatWeekday('2026-12-06', 'ca', 'long')
      }));
    `

    for (const tz of ['UTC', 'Europe/Madrid', 'America/Los_Angeles', 'Pacific/Auckland']) {
      const res = spawnSync(process.execPath, ['-e', script], {
        env: { ...process.env, TZ: tz },
        encoding: 'utf8',
      })
      assert.equal(res.status, 0, `Fallo en TZ=${tz}: ${res.stderr}`)
      const parsed = JSON.parse(res.stdout.trim()) as { short: string; weekday: string }
      assert.equal(parsed.short, '06/12/2026', `TZ=${tz}`)
      assert.equal(parsed.weekday, 'diumenge', `TZ=${tz}`)
    }
  })

  it('formatea timestamps ISO 8601 con zona explícita en Europe/Madrid (invierno, verano, cambio de día) y rechaza ambiguos', () => {
    const winter = formatDateTime('2026-01-15T10:30:00Z', 'ca', 'short')
    assert.match(winter, /15\/0?1\/(20)?26.*11:30/)

    const summer = formatDateTime('2026-07-15T10:30:00Z', 'es', 'short')
    assert.match(summer, /15\/0?7\/(20)?26.*12:30/)

    const withOffset = formatDateTime('2026-12-06T08:30:00+02:00', 'ca', 'short')
    assert.match(withOffset, /0?6\/12\/(20)?26.*0?7:30/)

    const dayRollover = formatDateTime('2026-12-06T23:30:00Z', 'es', 'short')
    assert.match(dayRollover, /0?7\/12\/(20)?26.*0?0:30/)

    assert.equal(formatDateTime('2026-12-06T08:30:00', 'ca'), MISSING_DISPLAY_VALUE)
    assert.equal(formatDateTime('no-es-fecha', 'es'), MISSING_DISPLAY_VALUE)
    assert.equal(formatDateTime(null, 'ca'), MISSING_DISPLAY_VALUE)
  })

  it('formatea horas locales HH:mm en 24h y días de la semana', () => {
    assert.equal(formatTime('00:00', 'ca'), '00:00')
    assert.equal(formatTime('09:30', 'es'), '09:30')
    assert.equal(formatTime('23:59', 'ca'), '23:59')

    for (const bad of ['24:00', '25:00', '09:75', '9:30', '', null, undefined]) {
      assert.equal(formatTime(bad, 'ca'), MISSING_DISPLAY_VALUE)
    }

    assert.equal(formatWeekday('2026-12-06', 'ca', 'long'), 'diumenge')
    assert.equal(formatWeekday('2026-12-06', 'es', 'long'), 'domingo')
    assert.ok(formatWeekday('2026-12-06', 'ca', 'short').length > 0)
    assert.equal(formatWeekday('2026-02-30', 'ca'), MISSING_DISPLAY_VALUE)
  })

  it('formatea números, importes en euros/céntimos y porcentajes rechazando valores inválidos', () => {
    assert.equal(formatNumber(0, 'ca'), '0')
    assert.equal(formatNumber(-0, 'es'), '0')
    assert.match(formatNumber(1245.75, 'es', { minimumFractionDigits: 2 }), /1.*245,75/)
    assert.equal(formatNumber(Number.NaN, 'ca'), MISSING_DISPLAY_VALUE)
    assert.equal(formatNumber(Number.POSITIVE_INFINITY, 'es'), MISSING_DISPLAY_VALUE)
    assert.equal(formatNumber(null, 'ca'), MISSING_DISPLAY_VALUE)

    assert.equal(
      normalizeSpaces(formatCurrency(20, 'ca')),
      normalizeSpaces(formatCurrencyFromCents(2000, 'ca')),
    )
    assert.match(normalizeSpaces(formatCurrencyFromCents(1500, 'ca')), /15,00 €/)
    assert.match(normalizeSpaces(formatCurrencyFromCents(3000, 'es')), /30,00 €/)
    assert.match(normalizeSpaces(formatCurrencyFromCents(5000, 'es')), /50,00 €/)
    assert.match(normalizeSpaces(formatCurrencyFromCents(1, 'ca')), /0,01 €/)
    assert.match(normalizeSpaces(formatCurrencyFromCents(0, 'ca')), /0,00 €/)
    assert.equal(formatCurrencyFromCents(12.5, 'ca'), MISSING_DISPLAY_VALUE)
    assert.equal(formatCurrencyFromCents(Number.MAX_SAFE_INTEGER + 1, 'ca'), MISSING_DISPLAY_VALUE)
    assert.equal(formatCurrencyFromCents(undefined, 'es'), MISSING_DISPLAY_VALUE)

    assert.match(normalizeSpaces(formatPercentage(0, 'ca')), /0 ?%/)
    assert.match(normalizeSpaces(formatPercentage(0.25, 'ca')), /25 ?%/)
    assert.match(normalizeSpaces(formatPercentage(0.754, 'es')), /75,4 ?%/)
    assert.match(normalizeSpaces(formatPercentage(1, 'ca')), /100 ?%/)
    assert.match(normalizeSpaces(formatPercentage(1.25, 'es')), /125 ?%/)
    assert.match(normalizeSpaces(formatPercentage(-0.1, 'ca')), /-10 ?%/)
    assert.equal(formatPercentage(Number.NaN, 'ca'), MISSING_DISPLAY_VALUE)
  })

  it('ordena cadenas localizadas con acentos, diéresis, apóstrofos y desempate determinista', () => {
    const names = ['Óscar', 'alba', 'Àlex', 'Íria', 'Éric', 'Marc']
    const sortedCa = [...names].sort((a, b) => compareLocalizedStrings(a, b, 'ca'))
    assert.deepEqual(sortedCa, ['alba', 'Àlex', 'Éric', 'Íria', 'Marc', 'Óscar'])

    const tieForward = compareLocalizedStrings('Àlex', 'àlex', 'ca')
    const tieBackward = compareLocalizedStrings('àlex', 'Àlex', 'ca')
    assert.notEqual(tieForward, 0)
    assert.equal(tieForward, -tieBackward)
  })

  it('rechaza tipos incorrectos en TypeScript', () => {
    const probePath = join(process.cwd(), 'frontend', 'src', 'i18n', '__formatters_probe__.ts')
    const probeSource = `
      import { formatDate, formatCurrencyFromCents } from './index'
      export const ok = formatDate('2026-12-06', 'ca', 'short')
      export const badLang = formatDate('2026-12-06', 'fr')
      export const badDateType = formatDate(123, 'ca')
      export const badCentsType = formatCurrencyFromCents('2000', 'ca')
      export const badVariant = formatDate('2026-12-06', 'ca', 'full')
    `

    const tsconfigRaw = readFileSync(
      join(process.cwd(), 'frontend', 'tsconfig.app.json'),
      'utf8',
    )
    const parsed = ts.parseConfigFileTextToJson(
      join(process.cwd(), 'frontend', 'tsconfig.app.json'),
      tsconfigRaw,
    )
    const configResult = ts.parseJsonConfigFileContent(
      parsed.config,
      ts.sys,
      join(process.cwd(), 'frontend'),
    )

    const defaultHost = ts.createCompilerHost(configResult.options)
    const customHost: typeof defaultHost = {
      ...defaultHost,
      fileExists: (fileName) =>
        fileName === probePath ? true : defaultHost.fileExists(fileName),
      readFile: (fileName) =>
        fileName === probePath ? probeSource : defaultHost.readFile(fileName),
      getSourceFile: (fileName, languageVersion, onError, shouldCreateNewSourceFile) => {
        if (fileName === probePath) {
          return ts.createSourceFile(fileName, probeSource, languageVersion)
        }
        return defaultHost.getSourceFile(
          fileName,
          languageVersion,
          onError,
          shouldCreateNewSourceFile,
        )
      },
    }

    const indexPath = join(process.cwd(), 'frontend', 'src', 'i18n', 'index.ts')
    const program = ts.createProgram([indexPath, probePath], configResult.options, customHost)
    const probeErrors = ts
      .getPreEmitDiagnostics(program)
      .filter((d) => d.file?.fileName === probePath)

    assert.equal(probeErrors.length, 4)
  })

  it('regresiones I18N-004, I18N-005 e I18N-006: años 0001-0099, offsets ISO inválidos y precisión MAX_SAFE_INTEGER', () => {
    // I18N-004: 0001-01-01 fue lunes (no martes como 1901-01-01) y el año no debe mapearse a 1901
    const yearOneDate = formatDate('0001-01-01', 'ca', 'short')
    assert.doesNotMatch(yearOneDate, /1901/)
    assert.equal(formatWeekday('0001-01-01', 'ca', 'long'), 'dilluns')
    assert.equal(formatWeekday('0099-01-01', 'es', 'long'), 'jueves')

    // I18N-005: offsets horarios fuera de rango y fracciones válidas
    assert.equal(formatDateTime('2026-12-06T08:30:00+99:00', 'ca'), MISSING_DISPLAY_VALUE)
    assert.equal(formatDateTime('2026-12-06T08:30:00+24:00', 'es'), MISSING_DISPLAY_VALUE)
    assert.equal(formatDateTime('2026-12-06T08:30:00+02:60', 'ca'), MISSING_DISPLAY_VALUE)
    assert.match(
      formatDateTime('2026-12-06T08:30:15.123Z', 'ca', 'short'),
      /0?6\/12\/(20)?26.*0?9:30/,
    )

    // I18N-006: exactitud hasta Number.MAX_SAFE_INTEGER y Number.MIN_SAFE_INTEGER en céntimos
    assert.match(
      normalizeSpaces(formatCurrencyFromCents(Number.MAX_SAFE_INTEGER, 'ca')),
      /90\.071\.992\.547\.409,91 €/,
    )
    assert.match(
      normalizeSpaces(formatCurrencyFromCents(Number.MIN_SAFE_INTEGER, 'es')),
      /-90\.071\.992\.547\.409,91 €/,
    )
  })
})
