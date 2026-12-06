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

const { HomeHelpGridSection } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'pages', 'public', 'home', 'HomeHelpGridSection.tsx'),
) as {
  HomeHelpGridSection: React.ComponentType
}

const { HomePage } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'pages', 'public', 'HomePage.tsx'),
) as {
  HomePage: React.ComponentType
}

const { DesignSystemPage } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'dev', 'design-system', 'DesignSystemPage.tsx'),
) as {
  DesignSystemPage: React.ComponentType
}

function renderHelpGrid(language: 'ca' | 'es'): string {
  return renderToStaticMarkup(
    React.createElement(
      MemoryRouter,
      { initialEntries: ['/'] },
      React.createElement(
        I18nProvider,
        { initialLanguage: language, syncDocumentLang: false, persistLanguage: false },
        React.createElement(HomeHelpGridSection, null),
      ),
    ),
  )
}

describe('Sección de cuatro tarjetas de colaboración (HomeHelpGridSection)', () => {
  it('renderiza en catalán exactamente cuatro tarjetas en orden con rutas, variantes DEC-FE-007 e iconos SVG', () => {
    const html = renderHelpGrid('ca')

    assert.match(html, /<h2[^>]*>Com pots ajudar\?<\/h2>/)
    assert.match(html, /Hi ha moltes maneres de formar part del canvi\. Troba la teva\./)

    const links = html.match(/<a\b[^>]*>/g) ?? []
    assert.equal(links.length, 4)

    const h3Titles = [...html.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map((m) => m[1])
    assert.deepEqual(h3Titles, [
      'Voluntariat',
      'Cases d&#x27;acollida',
      'Socis i donacions',
      'Adopcions',
    ])

    const hrefs = [...html.matchAll(/<a[^>]*href="([^"]+)"/g)].map((m) => m[1])
    assert.deepEqual(hrefs, ['/voluntariat', '/acollides', '/socis', '/adopcions'])

    const accents = [...html.matchAll(/data-accent="([^"]+)"/g)].map((m) => m[1])
    assert.deepEqual(accents, ['raspberry', 'sage', 'amber', 'blue'])

    assert.doesNotMatch(html, /href="\/documents"/)
    assert.doesNotMatch(html, /href="\/contacte"/)

    assert.match(html, /Comparteix el teu temps amb els animals i contribueix al seu benestar\./)
    assert.match(html, /Ofereix una llar temporal a un animal que ho necessita\./)
    assert.match(html, /Amb la teva aportació, ens ajudes a continuar la nostra tasca\./)
    assert.match(html, /Dona una nova oportunitat a un animal que espera una família\./)

    const svgs = html.match(/<svg\b[^>]*>/g) ?? []
    assert.equal(svgs.length, 8)
    for (const svg of svgs) {
      assert.match(svg, /aria-hidden="true"/)
      assert.match(svg, /focusable="false"/)
    }

    assert.doesNotMatch(html, /<button/)
    assert.doesNotMatch(html, /<a[^>]*><a/)
  })

  it('renderiza en castellano las cuatro tarjetas traducidas conservando orden, rutas y variantes', () => {
    const html = renderHelpGrid('es')

    assert.match(html, /<h2[^>]*>¿Cómo puedes ayudar\?<\/h2>/)
    assert.match(html, /Hay muchas maneras de formar parte del cambio\. Encuentra la tuya\./)

    const h3Titles = [...html.matchAll(/<h3[^>]*>([^<]+)<\/h3>/g)].map((m) => m[1])
    assert.deepEqual(h3Titles, [
      'Voluntariado',
      'Casas de acogida',
      'Socios y donaciones',
      'Adopciones',
    ])

    assert.match(html, /Comparte tu tiempo con los animales y contribuye a su bienestar\./)
    assert.match(html, /Ofrece un hogar temporal a un animal que lo necesita\./)
    assert.match(html, /Con tu aportación, nos ayudas a continuar nuestra labor\./)
    assert.match(html, /Da una nueva oportunidad a un animal que espera una familia\./)
  })

  it('integra Hero y cuatro tarjetas en HomePage y muestra PublicLinkCard en catálogo DEV', () => {
    const homeHtml = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(
          I18nProvider,
          { initialLanguage: 'ca', syncDocumentLang: false, persistLanguage: false },
          React.createElement(HomePage, null),
        ),
      ),
    )

    assert.equal((homeHtml.match(/<h1\b/g) ?? []).length, 1)
    assert.equal((homeHtml.match(/<h2\b/g) ?? []).length, 3)
    assert.equal((homeHtml.match(/<h3\b/g) ?? []).length, 4)
    assert.match(homeHtml, /<h1[^>]*>Junts podem <span[^>]*>canviar les seves vides<\/span><\/h1>/)
    assert.match(homeHtml, /<h2[^>]*>Com pots ajudar\?<\/h2>/)

    const catalogHtml = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/dev/design-system'] },
        React.createElement(DesignSystemPage, null),
      ),
    )
    assert.match(catalogHtml, /PublicLinkCard/)
    assert.match(catalogHtml, /data-accent="raspberry"/)
    assert.match(catalogHtml, /data-accent="sage"/)
    assert.match(catalogHtml, /data-accent="amber"/)
    assert.match(catalogHtml, /data-accent="blue"/)
  })
})
