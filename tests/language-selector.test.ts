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
      return loadTsModule(resolveLocalModule(dirname(normalized), specifier))
    }
    return req(specifier)
  }

  const fn = new Function('require', 'module', 'exports', transpiled.outputText)
  fn(localRequire, moduleObj, exportsObj)
  moduleCache.set(normalized, moduleObj.exports)
  return moduleObj.exports
}

const { LanguageSelector } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'components', 'ui', 'index.ts'),
) as {
  LanguageSelector: React.ComponentType<{ className?: string }>
}

const { I18nProvider } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'i18n', 'index.ts'),
) as {
  I18nProvider: React.ComponentType<{
    children: React.ReactNode
    initialLanguage?: 'ca' | 'es'
    syncDocumentLang?: boolean
  }>
}

describe('LanguageSelector (SSR y accesibilidad)', () => {
  it('renderiza grupo accesible, botones nativos CA/ES, separador decorativo y estado activo en catalán', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        null,
        React.createElement(LanguageSelector, null),
      ),
    )

    assert.match(html, /role="group"/)
    assert.match(html, /aria-label="Selector d’idioma"/)
    assert.match(html, /<button type="button" lang="ca" aria-label="Català" aria-pressed="true" class="button active">CA<\/button>/)
    assert.match(html, /<span class="separator" aria-hidden="true">\|<\/span>/)
    assert.match(html, /<button type="button" lang="es" aria-label="Castellà" aria-pressed="false" class="button">ES<\/button>/)
    assert.doesNotMatch(html, /disabled/)
  })

  it('refleja el estado activo en castellano reutilizando las traducciones de es.json', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        { initialLanguage: 'es' },
        React.createElement(LanguageSelector, null),
      ),
    )

    assert.match(html, /aria-label="Selector de idioma"/)
    assert.match(html, /<button type="button" lang="ca" aria-label="Catalán" aria-pressed="false" class="button">CA<\/button>/)
    assert.match(html, /<button type="button" lang="es" aria-label="Castellano" aria-pressed="true" class="button active">ES<\/button>/)
  })
})
