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

const { HomeCaadSection } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'pages', 'public', 'home', 'HomeCaadSection.tsx'),
) as {
  HomeCaadSection: React.ComponentType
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

describe('Banda institucional CAAD (HomeCaadSection + PublicCtaBand)', () => {
  it('renderiza en catalán con eyebrow, H2, descripción, enlace CTA /voluntariat y SVGs decorativos', () => {
    const html = renderComponent(HomeCaadSection, 'ca')

    assert.match(html, /<section[^>]*aria-labelledby="home-caad-band-title"/)
    assert.match(html, /toneSage/)
    assert.match(html, /El nostre compromís/)
    assert.match(html, /<h2 id="home-caad-band-title"[^>]*>Al costat dels animals del CAAD<\/h2>/)
    assert.match(
      html,
      /Som una associació independent que col·labora amb el CAAD del Penedès i Garraf per millorar el benestar dels animals\. Treballem per oferir-los acompanyament, afecte i noves oportunitats mentre esperen una família\./,
    )
    assert.match(
      html,
      /<a class="[^"]*button accentSage md[^"]*" href="\/voluntariat"[^>]*><span>Participa-hi<\/span><svg[^>]*aria-hidden="true"[^>]*focusable="false"/,
    )
    assert.equal((html.match(/<svg\b/g) ?? []).length, 2)
    assert.equal((html.match(/<svg[^>]*aria-hidden="true"[^>]*focusable="false"/g) ?? []).length, 2)
    assert.doesNotMatch(html, /<a[^>]*><button/)
    assert.doesNotMatch(html, /<h1\b/)
  })

  it('renderiza en castellano con todos los textos traducidos', () => {
    const html = renderComponent(HomeCaadSection, 'es')

    assert.match(html, /Nuestro compromiso/)
    assert.match(html, /<h2 id="home-caad-band-title"[^>]*>Al lado de los animales del CAAD<\/h2>/)
    assert.match(
      html,
      /Somos una asociación independiente que colabora con el CAAD del Penedès y Garraf para mejorar el bienestar de los animales\. Trabajamos para ofrecerles compañía, cariño y nuevas oportunidades mientras esperan una familia\./,
    )
    assert.match(
      html,
      /<a class="[^"]*button accentSage md[^"]*" href="\/voluntariat"[^>]*><span>Participa<\/span><svg[^>]*aria-hidden="true"/,
    )
  })

  it('se integra en HomePage en orden Hero -> 4 tarjetas -> Banda CAAD con un único H1', () => {
    const html = renderComponent(HomePage, 'ca')

    assert.equal((html.match(/<h1\b/g) ?? []).length, 1)
    assert.equal((html.match(/<h2\b/g) ?? []).length, 3)

    const heroPos = html.indexOf('Voluntariat i benestar animal')
    const helpPos = html.indexOf('Com pots ajudar?')
    const caadPos = html.indexOf('Al costat dels animals del CAAD')

    assert.ok(heroPos >= 0, 'Falta Hero en HomePage')
    assert.ok(helpPos > heroPos, 'Las 4 tarjetas deben ir debajo del Hero')
    assert.ok(caadPos > helpPos, 'La banda CAAD debe ir debajo de las 4 tarjetas')
  })

  it('mantiene paridad exacta CA/ES y traducciones requeridas de caadBand', () => {
    const ca = JSON.parse(
      readFileSync(join(process.cwd(), 'frontend', 'src', 'i18n', 'locales', 'ca.json'), 'utf8'),
    ) as {
      pages?: { home?: { caadBand?: Record<string, string> } }
    } & Record<string, unknown>
    const es = JSON.parse(
      readFileSync(join(process.cwd(), 'frontend', 'src', 'i18n', 'locales', 'es.json'), 'utf8'),
    ) as {
      pages?: { home?: { caadBand?: Record<string, string> } }
    } & Record<string, unknown>

    const caKeys = collectKeys(ca).sort()
    const esKeys = collectKeys(es).sort()

    assert.deepEqual(caKeys, esKeys)
    for (const field of ['eyebrow', 'title', 'description', 'cta']) {
      const fullKey = `pages.home.caadBand.${field}`
      assert.ok(caKeys.includes(fullKey), `Falta ${fullKey} en ca.json`)
      assert.ok(esKeys.includes(fullKey), `Falta ${fullKey} en es.json`)
      const caVal = ca.pages?.home?.caadBand?.[field]?.trim() ?? ''
      const esVal = es.pages?.home?.caadBand?.[field]?.trim() ?? ''
      assert.ok(caVal.length > 0, `Valor vacío para ${fullKey} en ca.json`)
      assert.ok(esVal.length > 0, `Valor vacío para ${fullKey} en es.json`)
      assert.notEqual(caVal, esVal, `Traducción idéntica no esperada en ${fullKey}`)
    }
  })

  it('expone Button accentSage y muestra PublicCtaBand en el catálogo DEV', () => {
    const sageBtn = renderToStaticMarkup(
      React.createElement(Button, { variant: 'accentSage' }, 'Participa'),
    )
    assert.match(sageBtn, /class="button accentSage md"/)

    const catalogHtml = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/dev/design-system'] },
        React.createElement(DesignSystemPage, null),
      ),
    )
    assert.match(catalogHtml, /accentSage/)
    assert.match(catalogHtml, /PublicCtaBand · DEC-FE-007/)
    assert.match(catalogHtml, /catalog-public-cta-band-sage/)
  })
})
