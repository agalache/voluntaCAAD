import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { basename, dirname, join, resolve } from 'node:path'
import { describe, it } from 'node:test'

const req = createRequire(join(process.cwd(), 'frontend', 'package.json'))
const ts = req('typescript') as typeof import('typescript')
const React = req('react') as typeof import('react')
const { renderToStaticMarkup } = req('react-dom/server') as typeof import('react-dom/server')
const { MemoryRouter, Route, Routes } = req('react-router-dom') as typeof import('react-router-dom')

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

  if (/\.(png|jpg|jpeg|webp|svg)$/i.test(normalized)) {
    const mod = { __esModule: true, default: `/assets/${basename(normalized)}` }
    moduleCache.set(normalized, mod)
    return mod
  }

  const source = readFileSync(normalized, 'utf8')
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

const layoutComponents = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'components', 'layout', 'index.ts'),
) as Record<string, any>

const { PublicLayout } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'layouts', 'PublicLayout.tsx'),
) as {
  PublicLayout: React.ComponentType
}

describe('Componentes estructurales de layout público (SSR)', () => {
  it('Container aplica variante public por defecto, reading, fluid y elemento semántico', () => {
    const { Container } = layoutComponents

    const defaultHtml = renderToStaticMarkup(
      React.createElement(Container, null, 'Contenido público'),
    )
    assert.match(defaultHtml, /^<div class="container public">Contenido público<\/div>$/)

    const readingHtml = renderToStaticMarkup(
      React.createElement(Container, { variant: 'reading', as: 'article' }, 'Lectura'),
    )
    assert.match(readingHtml, /^<article class="container reading">Lectura<\/article>$/)

    const fluidHtml = renderToStaticMarkup(
      React.createElement(Container, { variant: 'fluid', className: 'extra' }, 'Fluido'),
    )
    assert.match(fluidHtml, /^<div class="container fluid extra">Fluido<\/div>$/)
  })

  it('PageSection aplica fondos, espaciados, semántica, aria-labelledby y contenedor interno', () => {
    const { PageSection } = layoutComponents

    const defaultHtml = renderToStaticMarkup(
      React.createElement(
        PageSection,
        { id: 'sec-test', 'aria-labelledby': 'title-test' },
        React.createElement('h2', { id: 'title-test' }, 'Título'),
      ),
    )
    assert.match(
      defaultHtml,
      /<section class="section bg-default spacing-normal" id="sec-test" aria-labelledby="title-test">/,
    )
    assert.match(defaultHtml, /<div class="container public"><h2 id="title-test">Título<\/h2><\/div>/)

    const accentDivHtml = renderToStaticMarkup(
      React.createElement(
        PageSection,
        {
          as: 'div',
          background: 'accent',
          spacing: 'generous',
          container: 'none',
        },
        'Bloque sin contenedor',
      ),
    )
    assert.match(accentDivHtml, /^<div class="section bg-accent spacing-generous">Bloque sin contenedor<\/div>$/)
  })

  it('SkipLink apunta al destino configurado y su CSS no usa display:none ni visibility:hidden', () => {
    const { SkipLink } = layoutComponents
    const html = renderToStaticMarkup(React.createElement(SkipLink, null))
    assert.match(html, /href="#main-content"/)
    assert.match(html, />Saltar al contingut principal</)

    const css = readFileSync(
      join(process.cwd(), 'frontend', 'src', 'components', 'layout', 'SkipLink', 'SkipLink.module.css'),
      'utf8',
    )
    assert.doesNotMatch(css, /display:\s*none/i)
    assert.doesNotMatch(css, /visibility:\s*hidden/i)
    assert.doesNotMatch(css, /!important/i)
  })

  it('PublicLayout renderiza SkipLink, único main#main-content, header, footer y Outlet', () => {
    const html = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(
          Routes,
          null,
          React.createElement(
            Route,
            { path: '/', element: React.createElement(PublicLayout) },
            React.createElement(Route, {
              index: true,
              element: React.createElement('div', null, 'OUTLET_CHILD'),
            }),
          ),
        ),
      ),
    )

    assert.match(html, /href="#main-content"/)
    const mainMatches = html.match(/<main\b/g) ?? []
    assert.equal(mainMatches.length, 1)
    assert.match(html, /<main id="main-content" tabindex="-1"/)
    const headerMatches = html.match(/<header\b/g) ?? []
    assert.equal(headerMatches.length, 1)
    const navMatches = html.match(/<nav\b/g) ?? []
    assert.equal(navMatches.length, 3)
    const footerMatches = html.match(/<footer\b/g) ?? []
    assert.equal(footerMatches.length, 1)
    assert.match(html, /OUTLET_CHILD/)
  })

  it('PublicHeader y PublicNavigation renderizan marca, 7 enlaces en orden, enlace a /login y sin duplicar aria-current', () => {
    const { PublicHeader } = layoutComponents

    const homeHtml = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(PublicHeader, null),
      ),
    )

    assert.match(homeHtml, /<header\b/)
    assert.match(homeHtml, /href="\/"/)
    assert.match(homeHtml, /src="\/assets\/logo-compact\.png"/)
    assert.match(homeHtml, /alt=""/)
    assert.match(homeHtml, /VoluntaCAAD/)
    assert.match(homeHtml, /Associació de voluntaris · Penedès i Garraf/)
    assert.match(homeHtml, /<nav aria-label="Navegació principal">/)
    assert.doesNotMatch(homeHtml, /role="menu(item)?"/)
    assert.match(homeHtml, /<a[^>]*href="\/login"[^>]*>Àrea privada<\/a>/)

    const expectedOrder = [
      'Inici',
      'Voluntariat',
      'Acollides',
      'Fes-te soci',
      'Adopcions',
      'Documents',
      'Contacte',
    ]
    let lastIndex = -1
    for (const label of expectedOrder) {
      const idx = homeHtml.indexOf(`>${label}</a>`)
      assert.ok(idx > lastIndex, `Orden incorrecto para ${label}`)
      lastIndex = idx
    }

    assert.equal((homeHtml.match(/aria-current="page"/g) ?? []).length, 1)
    assert.match(homeHtml, /<a aria-current="page"[^>]*href="\/"[^>]*>Inici<\/a>/)

    const volHtml = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/voluntariat'] },
        React.createElement(PublicHeader, null),
      ),
    )
    assert.equal((volHtml.match(/aria-current="page"/g) ?? []).length, 1)
    assert.match(volHtml, /<a aria-current="page"[^>]*href="\/voluntariat"[^>]*>Voluntariat<\/a>/)

    const loginHtml = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/login'] },
        React.createElement(PublicHeader, null),
      ),
    )
    assert.equal((loginHtml.match(/aria-current="page"/g) ?? []).length, 1)
    assert.match(loginHtml, /aria-current="page"[^>]*href="\/login"/)
  })

  it('PublicHeader incluye botón hamburguesa accesible cerrado inicialmente y MobileNavigation comparte el inventario sin duplicar', () => {
    const { PublicHeader, MobileNavigation } = layoutComponents

    const headerHtml = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(PublicHeader, null),
      ),
    )

    const buttonMatch = headerHtml.match(/<button[^>]*>/)
    assert.ok(buttonMatch, 'Debe renderizar botón hamburguesa')
    assert.match(buttonMatch[0], /type="button"/)
    assert.match(buttonMatch[0], /aria-expanded="false"/)
    assert.match(buttonMatch[0], /aria-label="Obrir el menú de navegació"/)
    const controlsMatch = buttonMatch[0].match(/aria-controls="([^"]+)"/)
    assert.ok(controlsMatch, 'El botón debe tener aria-controls')
    const panelId = controlsMatch[1]
    assert.ok(
      headerHtml.includes(`id="${panelId}" hidden=""`),
      'El panel móvil debe iniciar cerrado con hidden y el mismo id de aria-controls',
    )

    const openMobileHtml = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/voluntariat'] },
        React.createElement(MobileNavigation, {
          id: 'mobile-panel-test',
          isOpen: true,
          onClose: () => {},
        }),
      ),
    )
    assert.doesNotMatch(openMobileHtml, /id="mobile-panel-test"[^>]*hidden/)
    assert.match(openMobileHtml, /<nav aria-label="Navegació principal mòbil">/)
    assert.doesNotMatch(openMobileHtml, /role="menu(item)?"/)
    assert.match(openMobileHtml, /<a[^>]*href="\/login"[^>]*>Àrea privada<\/a>/)
    assert.equal((openMobileHtml.match(/aria-current="page"/g) ?? []).length, 1)
    assert.match(
      openMobileHtml,
      /<a aria-current="page"[^>]*href="\/voluntariat"[^>]*>Voluntariat<\/a>/,
    )
  })

  it('PublicFooter renderiza identidad, Col·labora, Informació, copyright dinámico y sin enlaces rotos ni externos no confirmados', () => {
    const { PublicFooter } = layoutComponents
    const currentYear = new Date().getFullYear()

    const html = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(PublicFooter, null),
      ),
    )

    assert.match(html, /<footer\b/)
    assert.match(html, /src="\/assets\/logo-compact\.png"/)
    assert.match(html, /VoluntaCAAD/)
    assert.match(html, /Associació de voluntaris · Penedès i Garraf/)
    assert.match(html, /<nav aria-label="Col·labora"/)
    assert.match(html, /<nav aria-label="Informació"/)
    assert.match(html, /<a[^>]*href="\/voluntariat"[^>]*>Voluntariat<\/a>/)
    assert.match(html, /<a[^>]*href="\/socis"[^>]*>Fes-te soci<\/a>/)
    assert.match(html, /<a[^>]*href="\/socis"[^>]*>Donacions<\/a>/)
    assert.match(html, /<a[^>]*href="\/acollides"[^>]*>Acollides<\/a>/)
    assert.match(html, /<a[^>]*href="\/adopcions"[^>]*>Adopcions<\/a>/)
    assert.match(html, /<a[^>]*href="\/contacte"[^>]*>Contacte<\/a>/)
    assert.match(html, /<a[^>]*href="\/documents"[^>]*>Documents<\/a>/)
    assert.match(html, /<a[^>]*href="\/login"[^>]*>Àrea privada<\/a>/)
    assert.ok(html.includes(`© ${currentYear} VoluntaCAAD`))
    assert.doesNotMatch(html, /href="#"/)
    assert.doesNotMatch(html, /href="https?:\/\//)
    assert.doesNotMatch(html, /Canals oficials/)
    assert.doesNotMatch(html, /Informació legal/)

    const withExternalHtml = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/'] },
        React.createElement(PublicFooter, {
          socialLinks: [{ label: 'Instagram oficial', href: 'https://example.org/caad' }],
        }),
      ),
    )
    assert.match(withExternalHtml, /rel="noopener noreferrer"/)
    assert.match(withExternalHtml, /href="https:\/\/example\.org\/caad"/)
  })
})
