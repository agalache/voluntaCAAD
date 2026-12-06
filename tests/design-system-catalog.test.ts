import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, dirname, join, resolve } from 'node:path'
import { describe, it } from 'node:test'

const req = createRequire(join(process.cwd(), 'frontend', 'package.json'))
const ts = req('typescript') as typeof import('typescript')
const React = req('react') as typeof import('react')
const { renderToStaticMarkup } = req('react-dom/server') as typeof import('react-dom/server')

const moduleCache = new Map<string, Record<string, unknown>>()

function resolveLocalModule(fromDir: string, request: string): string {
  const base = resolve(fromDir, request)
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.js`,
    join(base, 'index.ts'),
    join(base, 'index.tsx'),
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
  return base
}

function loadTsModule(filePath: string): Record<string, unknown> {
  const normalized = resolve(filePath)
  const cached = moduleCache.get(normalized)
  if (cached) {
    return cached
  }

  if (normalized.endsWith('.module.css')) {
    const proxy = new Proxy({}, { get: (_target, prop) => String(prop) })
    const mod = { __esModule: true, default: proxy }
    moduleCache.set(normalized, mod)
    return mod
  }

  if (normalized.endsWith('.json')) {
    const mod = JSON.parse(readFileSync(normalized, 'utf8')) as Record<string, unknown>
    moduleCache.set(normalized, mod)
    return mod
  }

  if (/\.(png|jpg|jpeg|webp|svg)$/i.test(normalized)) {
    const mod = { __esModule: true, default: `/assets/${basename(normalized)}` }
    moduleCache.set(normalized, mod)
    return mod
  }

  const source = readFileSync(normalized, 'utf8').replace(
    /\bimport\.meta\.env\b/g,
    '({ DEV: false })',
  )
  const transpiled = ts.transpileModule(source, {
    fileName: normalized,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  })

  const exportsObj: Record<string, unknown> = {}
  const moduleObj = { exports: exportsObj }
  moduleCache.set(normalized, exportsObj)

  const localRequire = (specifier: string) => {
    if (specifier.startsWith('.')) {
      const target = resolveLocalModule(dirname(normalized), specifier)
      return loadTsModule(target)
    }
    return req(specifier)
  }

  const fn = new Function('require', 'module', 'exports', transpiled.outputText)
  fn(localRequire, moduleObj, exportsObj)
  moduleCache.set(normalized, moduleObj.exports)
  return moduleObj.exports
}

const { MemoryRouter } = req('react-router-dom') as typeof import('react-router-dom')

const { areDevToolsEnabled, isLegacyDesignSystemQuery } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'dev', 'design-system', 'devView.ts'),
) as {
  areDevToolsEnabled: (params: { isDev: boolean; appEnv?: string }) => boolean
  isLegacyDesignSystemQuery: (search: string) => boolean
}

const { DesignSystemPage } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'dev', 'design-system', 'DesignSystemPage.tsx'),
) as {
  DesignSystemPage: React.ComponentType
}

describe('Catálogo visual del sistema de diseño (exclusivo DEV)', () => {
  it('habilita herramientas DEV solo en modo DEV y entorno development, y detecta ?view=design-system', () => {
    assert.equal(areDevToolsEnabled({ isDev: true, appEnv: 'development' }), true)
    assert.equal(areDevToolsEnabled({ isDev: false, appEnv: 'development' }), false)
    assert.equal(areDevToolsEnabled({ isDev: true, appEnv: 'staging' }), false)
    assert.equal(areDevToolsEnabled({ isDev: false, appEnv: 'production' }), false)

    assert.equal(isLegacyDesignSystemQuery('?view=design-system'), true)
    assert.equal(isLegacyDesignSystemQuery(''), false)
  })

  it('renderiza en SSR las 13 secciones del catálogo y la navegación accesible hacia /dev/diagnostics', () => {
    const html = renderToStaticMarkup(
      React.createElement(MemoryRouter, null, React.createElement(DesignSystemPage)),
    )

    assert.match(html, /Sistema de diseño/)
    assert.match(html, /Entorno DEV/)
    assert.match(html, /href="\/dev\/diagnostics"/)
    assert.match(html, /Volver al diagnóstico/)
    assert.match(html, /aria-label="Secciones del sistema de diseño"/)

    const expectedSectionIds = [
      'sec-colores',
      'sec-tipografia',
      'sec-espaciados',
      'sec-radios-sombras',
      'sec-logotipo',
      'sec-botones',
      'sec-tarjetas',
      'sec-indicadores',
      'sec-encabezados',
      'sec-formularios',
      'sec-alertas',
      'sec-estados',
      'sec-accesibilidad',
      'sec-layout-contenidors',
      'sec-formats-localitzats',
    ]

    for (const sectionId of expectedSectionIds) {
      assert.ok(html.includes(`id="${sectionId}"`), `Falta la sección ${sectionId}`)
    }
  })

  it('muestra las 12 combinaciones con clases reales y criterios diferenciados (REV-001) y metadatos de logotipo (REV-002)', () => {
    const html = renderToStaticMarkup(
      React.createElement(MemoryRouter, null, React.createElement(DesignSystemPage)),
    )

    const expectedSampleClasses = [
      'pairSampleTextOnBg',
      'pairSampleSecondaryOnSurface',
      'pairSamplePrimaryBtn',
      'pairSampleSecondaryBtn',
      'pairSampleInteractiveBorder',
      'pairSampleDecorativeDivider',
      'pairSampleSuccess',
      'pairSampleWarning',
      'pairSampleError',
      'pairSampleInfo',
      'pairSampleNeutral',
      'pairSampleGpp',
    ]
    for (const cls of expectedSampleClasses) {
      assert.ok(html.includes(cls), `Falta la muestra visual ${cls}`)
    }

    assert.match(html, /Texto normal \(mínimo 4\.5:1\)/)
    assert.match(html, /Elemento interactivo no textual \(mínimo 3:1\)/)
    assert.match(html, /Elemento puramente decorativo \(criterio no aplicable\)/)
    assert.match(html, /No aplicable \(decorativo\)/)

    assert.match(html, /logo-full\.png/)
    assert.match(html, /960 × 960 px/)
    assert.match(html, /480 KB/)
    assert.match(html, /logo-compact\.png/)
    assert.match(html, /256 × 256 px/)
    assert.match(html, /65 KB/)
    assert.match(html, /logo-icon\.png/)
    assert.match(html, /512 × 512 px/)
    assert.match(html, /132 KB/)
  })
})
