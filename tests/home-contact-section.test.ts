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

const { HomeContactSection } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'pages', 'public', 'home', 'HomeContactSection.tsx'),
) as {
  HomeContactSection: React.ComponentType
}

const { HomePage } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'pages', 'public', 'HomePage.tsx'),
) as {
  HomePage: React.ComponentType
}

const { Button } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'components', 'ui', 'index.ts'),
) as {
  Button: React.ComponentType<{ variant?: string; children: React.ReactNode }>
}

const { DesignSystemPage } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'dev', 'design-system', 'DesignSystemPage.tsx'),
) as {
  DesignSystemPage: React.ComponentType
}

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const nextKey = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return collectKeys(value as Record<string, unknown>, nextKey)
    }
    return [nextKey]
  })
}

function renderComponent(Component: React.ComponentType, language: 'ca' | 'es'): string {
  return renderToStaticMarkup(
    React.createElement(
      MemoryRouter,
      { initialEntries: ['/'] },
      React.createElement(
        I18nProvider,
        { initialLanguage: language, syncDocumentLang: false, persistLanguage: false },
        React.createElement(Component, null),
      ),
    ),
  )
}

describe('Llamada a la acción de contacto (HomeContactSection + PublicCtaBand raspberry)', () => {
  it('renderiza en catalán con H2, descripción, enlace /contacte, variante raspberry/centered y 3 SVGs decorativos', () => {
    const html = renderComponent(HomeContactSection, 'ca')

    assert.match(html, /<section[^>]*aria-labelledby="home-contact-band-title"/)
    assert.match(html, /toneRaspberry/)
    assert.match(html, /layoutCentered/)
    assert.match(
      html,
      /<h2 id="home-contact-band-title"[^>]*>Vols ajudar però no saps per on començar\?<\/h2>/,
    )
    assert.match(
      html,
      /Tens dubtes sobre el voluntariat, les acollides, les adopcions o altres maneres de col·laborar\? Estarem encantats d&#x27;ajudar-te\./,
    )
    assert.match(
      html,
      /<a class="[^"]*button accentInverse md[^"]*" href="\/contacte"[^>]*>.*<span>Contacta amb nosaltres<\/span>.*<svg[^>]*aria-hidden="true"[^>]*focusable="false"/,
    )
    assert.equal((html.match(/<svg\b/g) ?? []).length, 3)
    assert.equal((html.match(/<svg[^>]*aria-hidden="true"[^>]*focusable="false"/g) ?? []).length, 3)
    assert.doesNotMatch(html, /<a[^>]*><button/)
    assert.doesNotMatch(html, /<h1\b/)
  })

  it('renderiza en castellano con todos los textos traducidos y enlace /contacte', () => {
    const html = renderComponent(HomeContactSection, 'es')

    assert.match(
      html,
      /<h2 id="home-contact-band-title"[^>]*>¿Quieres ayudar pero no sabes por dónde empezar\?<\/h2>/,
    )
    assert.match(
      html,
      /¿Tienes dudas sobre el voluntariado, las acogidas, las adopciones u otras formas de colaborar\? Estaremos encantados de ayudarte\./,
    )
    assert.match(
      html,
      /<a class="[^"]*button accentInverse md[^"]*" href="\/contacte"[^>]*>.*<span>Contacta con nosotros<\/span>/,
    )
  })

  it('se integra en HomePage en orden Hero -> 4 tarjetas -> Banda CAAD -> Contacto con 1 H1, 3 H2 y 4 H3', () => {
    const html = renderComponent(HomePage, 'ca')

    assert.equal((html.match(/<h1\b/g) ?? []).length, 1)
    assert.equal((html.match(/<h2\b/g) ?? []).length, 3)
    assert.equal((html.match(/<h3\b/g) ?? []).length, 4)

    const heroPos = html.indexOf('Voluntariat i benestar animal')
    const helpPos = html.indexOf('Com pots ajudar?')
    const caadPos = html.indexOf('Al costat dels animals del CAAD')
    const contactPos = html.indexOf('Vols ajudar però no saps per on començar?')

    assert.ok(heroPos >= 0, 'Falta Hero en HomePage')
    assert.ok(helpPos > heroPos, 'Las 4 tarjetas deben ir debajo del Hero')
    assert.ok(caadPos > helpPos, 'La banda CAAD debe ir debajo de las 4 tarjetas')
    assert.ok(contactPos > caadPos, 'La CTA de contacto debe ir debajo de la banda CAAD')
  })

  it('mantiene paridad exacta CA/ES y traducciones requeridas de contactBand', () => {
    const ca = JSON.parse(
      readFileSync(join(process.cwd(), 'frontend', 'src', 'i18n', 'locales', 'ca.json'), 'utf8'),
    ) as {
      pages?: { home?: { contactBand?: Record<string, string> } }
    } & Record<string, unknown>
    const es = JSON.parse(
      readFileSync(join(process.cwd(), 'frontend', 'src', 'i18n', 'locales', 'es.json'), 'utf8'),
    ) as {
      pages?: { home?: { contactBand?: Record<string, string> } }
    } & Record<string, unknown>

    const caKeys = collectKeys(ca).sort()
    const esKeys = collectKeys(es).sort()

    assert.deepEqual(caKeys, esKeys)
    for (const field of ['title', 'description', 'cta']) {
      const fullKey = `pages.home.contactBand.${field}`
      assert.ok(caKeys.includes(fullKey), `Falta ${fullKey} en ca.json`)
      assert.ok(esKeys.includes(fullKey), `Falta ${fullKey} en es.json`)
      const caVal = ca.pages?.home?.contactBand?.[field]?.trim() ?? ''
      const esVal = es.pages?.home?.contactBand?.[field]?.trim() ?? ''
      assert.ok(caVal.length > 0, `Valor vacío para ${fullKey} en ca.json`)
      assert.ok(esVal.length > 0, `Valor vacío para ${fullKey} en es.json`)
      assert.notEqual(caVal, esVal, `Traducción idéntica no esperada en ${fullKey}`)
    }
  })

  it('expone Button accentInverse, conserva focus-visible blanco y muestra ambas variantes de PublicCtaBand en catálogo DEV', () => {
    const inverseBtn = renderToStaticMarkup(
      React.createElement(Button, { variant: 'accentInverse' }, 'Contacta'),
    )
    assert.match(inverseBtn, /class="button accentInverse md"/)

    const buttonCss = readFileSync(
      join(process.cwd(), 'frontend', 'src', 'components', 'ui', 'Button', 'Button.module.css'),
      'utf8',
    )
    assert.match(
      buttonCss,
      /\.accentInverse:focus-visible\s*\{[^}]*outline:\s*var\(--focus-width\)\s+solid\s+var\(--color-text-inverse\)/,
    )
    assert.match(
      buttonCss,
      /\.accentInverse:hover:not\(:disabled\)\s*\{[^}]*color:\s*var\(--color-accent-raspberry-strong\)/,
    )

    const catalogHtml = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/dev/design-system'] },
        React.createElement(DesignSystemPage, null),
      ),
    )
    assert.match(catalogHtml, /accentInverse/)
    assert.match(catalogHtml, /catalog-public-cta-band-sage/)
    assert.match(catalogHtml, /catalog-public-cta-band-raspberry/)
  })
})
