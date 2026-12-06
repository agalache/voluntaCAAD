import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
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
  if (moduleCache.has(filePath)) {
    return moduleCache.get(filePath)!
  }

  if (filePath.endsWith('.json')) {
    const parsed = JSON.parse(readFileSync(filePath, 'utf8')) as Record<string, unknown>
    moduleCache.set(filePath, parsed)
    return parsed
  }

  const source = readFileSync(filePath, 'utf8').replace(
    /import\.meta\.env/g,
    '({ DEV: false })',
  )
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
    fileName: filePath,
  })

  const mod = { exports: {} as Record<string, unknown> }
  moduleCache.set(filePath, mod.exports)

  const localRequire = (request: string) => {
    if (request.startsWith('.')) {
      return loadModule(resolveLocalModule(dirname(filePath), request))
    }
    return req(request)
  }

  const fn = new Function('exports', 'require', 'module', transpiled.outputText)
  fn(mod.exports, localRequire, mod)
  moduleCache.set(filePath, mod.exports)
  return mod.exports
}

const { I18nProvider, useTranslation, LANGUAGE_STORAGE_KEY } = loadModule(
  join(process.cwd(), 'frontend', 'src', 'i18n', 'index.ts'),
) as {
  I18nProvider: React.ComponentType<{
    children: React.ReactNode
    initialLanguage?: string
    syncDocumentLang?: boolean
    persistLanguage?: boolean
  }>
  useTranslation: () => {
    language: string
    locale: string
    setLanguage: (lang: string) => void
    t: (key: string, params?: Record<string, string | number>) => string
  }
  LANGUAGE_STORAGE_KEY: string
}

function withMockStorage<T>(storedValue: string | null, run: () => T): T {
  const hadWindow = Object.prototype.hasOwnProperty.call(globalThis, 'window')
  const previousWindow = (globalThis as { window?: unknown }).window
  Object.defineProperty(globalThis, 'window', {
    value: {
      localStorage: {
        getItem: (key: string) => (key === LANGUAGE_STORAGE_KEY ? storedValue : null),
        setItem: () => {},
      },
    },
    configurable: true,
    writable: true,
  })
  try {
    return run()
  } finally {
    if (hadWindow) {
      Object.defineProperty(globalThis, 'window', {
        value: previousWindow,
        configurable: true,
        writable: true,
      })
    } else {
      delete (globalThis as { window?: unknown }).window
    }
  }
}

function ConsumerProbe({ prefix }: { prefix: string }) {
  const { language, locale, t } = useTranslation()
  return React.createElement(
    'span',
    { 'data-probe': prefix },
    `${language}|${locale}|${t('navigation.home')}|${t('footer.copyright', { year: 2026 })}`,
  )
}

describe('I18nProvider y useTranslation (SSR y manejo de contexto)', () => {
  it('inicializa en catalán (ca / ca-ES) por defecto y alimenta múltiples consumidores', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        null,
        React.createElement(ConsumerProbe, { prefix: 'a' }),
        React.createElement(ConsumerProbe, { prefix: 'b' }),
      ),
    )

    assert.match(html, /data-probe="a">ca\|ca-ES\|Inici\|© 2026 VoluntaCAAD</)
    assert.match(html, /data-probe="b">ca\|ca-ES\|Inici\|© 2026 VoluntaCAAD</)
  })

  it('soporta initialLanguage="es" y aplica fallback a ca si initialLanguage es inválido', () => {
    const esHtml = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        { initialLanguage: 'es' },
        React.createElement(ConsumerProbe, { prefix: 'es' }),
      ),
    )
    assert.match(esHtml, /es\|es-ES\|Inicio\|© 2026 VoluntaCAAD/)

    const fallbackHtml = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        { initialLanguage: 'de' },
        React.createElement(ConsumerProbe, { prefix: 'fallback' }),
      ),
    )
    assert.match(fallbackHtml, /ca\|ca-ES\|Inici\|© 2026 VoluntaCAAD/)
  })

  it('lanza error claro si useTranslation se invoca fuera de I18nProvider', () => {
    assert.throws(
      () => renderToStaticMarkup(React.createElement(ConsumerProbe, { prefix: 'orphan' })),
      /useTranslation debe utilizarse dentro de I18nProvider\./,
    )
  })

  it('aplica la precedencia initialLanguage > localStorage > ca y respeta persistLanguage=false', () => {
    withMockStorage('es', () => {
      const fromStorage = renderToStaticMarkup(
        React.createElement(
          I18nProvider,
          null,
          React.createElement(ConsumerProbe, { prefix: 'stored-es' }),
        ),
      )
      assert.match(fromStorage, /es\|es-ES\|Inicio/)

      const explicitOverridesStorage = renderToStaticMarkup(
        React.createElement(
          I18nProvider,
          { initialLanguage: 'ca' },
          React.createElement(ConsumerProbe, { prefix: 'override-ca' }),
        ),
      )
      assert.match(explicitOverridesStorage, /ca\|ca-ES\|Inici/)

      const isolatedDemo = renderToStaticMarkup(
        React.createElement(
          I18nProvider,
          { persistLanguage: false, syncDocumentLang: false },
          React.createElement(ConsumerProbe, { prefix: 'demo' }),
        ),
      )
      assert.match(isolatedDemo, /ca\|ca-ES\|Inici/)
    })

    withMockStorage('invalid-lang', () => {
      const invalidStored = renderToStaticMarkup(
        React.createElement(
          I18nProvider,
          null,
          React.createElement(ConsumerProbe, { prefix: 'invalid-stored' }),
        ),
      )
      assert.match(invalidStored, /ca\|ca-ES\|Inici/)
    })
  })
})
