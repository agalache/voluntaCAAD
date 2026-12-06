import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, dirname, join, resolve } from 'node:path'
import { describe, it } from 'node:test'

const req = createRequire(join(process.cwd(), 'frontend', 'package.json'))
const ts = req('typescript') as typeof import('typescript')
const React = req('react') as typeof import('react')
const { renderToStaticMarkup } = req('react-dom/server') as typeof import('react-dom/server')
const { MemoryRouter } = req('react-router-dom') as typeof import('react-router-dom')

const moduleCache = new Map<string, Record<string, unknown>>()

function resolveLocalModule(fromDir: string, request: string): string {
  const base = resolve(fromDir, request)
  const candidates = [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.json`,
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
  return request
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
    /import\.meta\.env/g,
    '({ DEV: false, VITE_APP_ENV: undefined })',
  )
  const transpiled = ts.transpileModule(source, {
    fileName: normalized,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      moduleResolution: ts.ModuleResolutionKind.Node10,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
      allowSyntheticDefaultImports: true,
      resolveJsonModule: true,
    },
  })

  const exportsObj: Record<string, unknown> = {}
  const moduleObj = { exports: exportsObj }

  const localRequire = (specifier: string) => {
    if (specifier.startsWith('.')) {
      return loadTsModule(resolveLocalModule(dirname(normalized), specifier))
    }
    return req(specifier)
  }

  const fn = new Function('require', 'module', 'exports', transpiled.outputText)
  fn(localRequire, moduleObj, exportsObj)
  moduleCache.set(normalized, moduleObj.exports)
  return moduleObj.exports
}

const {
  COMPACT_ENTER_SCROLL_Y,
  COMPACT_EXIT_SCROLL_Y,
  COMPACT_MIN_SCROLLABLE_RANGE,
  resolveCompactHeaderState,
} = loadTsModule(
  join(
    process.cwd(),
    'frontend',
    'src',
    'components',
    'layout',
    'PublicHeader',
    'useCompactHeader.ts',
  ),
) as {
  COMPACT_ENTER_SCROLL_Y: number
  COMPACT_EXIT_SCROLL_Y: number
  COMPACT_MIN_SCROLLABLE_RANGE: number
  resolveCompactHeaderState: (
    isCurrentlyCompact: boolean,
    scrollY: number,
    options?: { maxScrollY?: number },
  ) => boolean
}

const { I18nProvider } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'i18n', 'index.ts'),
) as {
  I18nProvider: React.ComponentType<{
    children: React.ReactNode
    initialLanguage?: 'ca' | 'es'
    syncDocumentLang?: boolean
    persistLanguage?: boolean
  }>
}

const { PublicHeader } = loadTsModule(
  join(
    process.cwd(),
    'frontend',
    'src',
    'components',
    'layout',
    'PublicHeader',
    'PublicHeader.tsx',
  ),
) as {
  PublicHeader: React.ComponentType
}

describe('HEADER-001 adaptativo: compactación durante el scroll', () => {
  it('mantiene estado normal al inicio, activa compacto al superar el umbral y aplica histéresis sin oscilaciones', () => {
    assert.ok(COMPACT_ENTER_SCROLL_Y > COMPACT_EXIT_SCROLL_Y)
    assert.ok(COMPACT_ENTER_SCROLL_Y - COMPACT_EXIT_SCROLL_Y >= 70)

    // Estado inicial normal
    assert.equal(resolveCompactHeaderState(false, 0, { maxScrollY: 800 }), false)
    assert.equal(
      resolveCompactHeaderState(false, COMPACT_ENTER_SCROLL_Y - 1, { maxScrollY: 800 }),
      false,
    )

    // Activación al alcanzar umbral de entrada
    assert.equal(
      resolveCompactHeaderState(false, COMPACT_ENTER_SCROLL_Y, { maxScrollY: 800 }),
      true,
    )
    assert.equal(resolveCompactHeaderState(false, 350, { maxScrollY: 800 }), true)

    // Estabilidad en banda muerta (no oscila al bajar cerca del umbral de entrada)
    assert.equal(
      resolveCompactHeaderState(true, COMPACT_ENTER_SCROLL_Y - 10, { maxScrollY: 800 }),
      true,
    )
    assert.equal(
      resolveCompactHeaderState(true, COMPACT_EXIT_SCROLL_Y + 1, { maxScrollY: 800 }),
      true,
    )

    // Regreso a normal solo al alcanzar umbral de salida
    assert.equal(
      resolveCompactHeaderState(true, COMPACT_EXIT_SCROLL_Y, { maxScrollY: 800 }),
      false,
    )
    assert.equal(resolveCompactHeaderState(true, 0, { maxScrollY: 800 }), false)
  })

  it('evita activar estado compacto en páginas cortas donde la compactación podría eliminar el scroll', () => {
    assert.equal(
      resolveCompactHeaderState(false, COMPACT_ENTER_SCROLL_Y + 20, {
        maxScrollY: COMPACT_MIN_SCROLLABLE_RANGE - 1,
      }),
      false,
    )
    assert.equal(
      resolveCompactHeaderState(false, COMPACT_ENTER_SCROLL_Y + 20, {
        maxScrollY: COMPACT_MIN_SCROLLABLE_RANGE,
      }),
      true,
    )
  })

  it('renderiza PublicHeader en estado normal inicial sin duplicar controles ni cabeceras', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(
          I18nProvider,
          { initialLanguage: 'ca', syncDocumentLang: false, persistLanguage: false },
          React.createElement(PublicHeader, null),
        ),
      ),
    )

    assert.equal((html.match(/<header\b/g) ?? []).length, 1)
    assert.match(html, /data-compact="false"/)
    assert.equal((html.match(/<nav\b/g) ?? []).length, 1)
    assert.equal((html.match(/role="group"/g) ?? []).length, 1)
    assert.equal((html.match(/href="\/login"/g) ?? []).length, 1)
  })

  it('limpia listeners/observers en useCompactHeader y PublicHeader y conserva reglas CSS de HEADER-001', () => {
    const hookSrc = readFileSync(
      join(
        process.cwd(),
        'frontend',
        'src',
        'components',
        'layout',
        'PublicHeader',
        'useCompactHeader.ts',
      ),
      'utf8',
    )
    const headerSrc = readFileSync(
      join(
        process.cwd(),
        'frontend',
        'src',
        'components',
        'layout',
        'PublicHeader',
        'PublicHeader.tsx',
      ),
      'utf8',
    )
    const headerCss = readFileSync(
      join(
        process.cwd(),
        'frontend',
        'src',
        'components',
        'layout',
        'PublicHeader',
        'PublicHeader.module.css',
      ),
      'utf8',
    )

    assert.match(hookSrc, /addEventListener\('scroll',[^)]*\{\s*passive:\s*true\s*\}/)
    assert.match(hookSrc, /removeEventListener\('scroll'/)
    assert.match(hookSrc, /cancelAnimationFrame/)
    assert.match(headerSrc, /observer\.disconnect\(\)/)
    assert.match(headerSrc, /removeProperty\('--public-header-offset'\)/)
    assert.match(headerCss, /@media\s*\(min-width:\s*80rem\)/)
    assert.match(headerCss, /\.compact\s+\.chrome/)
    assert.match(headerCss, /\.compact\s+\.brandSubtitle\s*\{\s*display:\s*none;/)
  })
})
