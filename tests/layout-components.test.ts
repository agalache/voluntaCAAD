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
    const html = renderWithRouter('/', React.createElement(SkipLink, null))
    assert.match(html, /href="#main-content"/)
    assert.match(html, />Saltar al contingut principal</)

    const esHtml = renderWithRouter('/', React.createElement(SkipLink, null), 'es')
    assert.match(esHtml, />Saltar al contenido principal</)

    const css = readFileSync(
      join(process.cwd(), 'frontend', 'src', 'components', 'layout', 'SkipLink', 'SkipLink.module.css'),
      'utf8',
    )
    assert.doesNotMatch(css, /display:\s*none/i)
    assert.doesNotMatch(css, /visibility:\s*hidden/i)
    assert.doesNotMatch(css, /!important/i)
  })

const { I18nProvider } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'i18n', 'index.ts'),
) as {
  I18nProvider: React.ComponentType<{
    children: React.ReactNode
    initialLanguage?: 'ca' | 'es'
    persistLanguage?: boolean
    syncDocumentLang?: boolean
  }>
}

function renderWithRouter(
  initialEntry: string,
  element: React.ReactElement,
  initialLanguage: 'ca' | 'es' = 'ca',
): string {
  return renderToStaticMarkup(
    React.createElement(
      I18nProvider,
      { initialLanguage, persistLanguage: false, syncDocumentLang: false },
      React.createElement(MemoryRouter, { initialEntries: [initialEntry] }, element),
    ),
  )
}

  it('PublicLayout renderiza SkipLink, único main#main-content, header, footer y Outlet', () => {
    const html = renderWithRouter(
      '/',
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

    const homeHtml = renderWithRouter('/', React.createElement(PublicHeader, null))

    assert.match(homeHtml, /<header\b/)
    assert.match(homeHtml, /href="\/"/)
    assert.match(homeHtml, /src="\/assets\/logo-compact\.png"/)
    assert.match(homeHtml, /alt=""/)
    assert.match(homeHtml, /Volunta<span class="brandAccent">CAAD<\/span>/)
    assert.ok(homeHtml.replace(/<[^>]+>/g, '').includes('VoluntaCAAD'))
    assert.match(homeHtml, /Associació de voluntaris · Penedès i Garraf/)
    assert.match(homeHtml, /<nav aria-label="Navegació principal"[^>]*>/)
    assert.doesNotMatch(homeHtml, /role="menu(item)?"/)
    assert.match(homeHtml, /<a[^>]*href="\/login"[^>]*>.*<span>Àrea privada<\/span><\/a>/)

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

    const volHtml = renderWithRouter('/voluntariat', React.createElement(PublicHeader, null))
    assert.equal((volHtml.match(/aria-current="page"/g) ?? []).length, 1)
    assert.match(volHtml, /<a aria-current="page"[^>]*href="\/voluntariat"[^>]*>Voluntariat<\/a>/)

    const loginHtml = renderWithRouter('/login', React.createElement(PublicHeader, null))
    assert.equal((loginHtml.match(/aria-current="page"/g) ?? []).length, 1)
    assert.match(loginHtml, /aria-current="page"[^>]*href="\/login"/)
  })

  it('PublicHeader incluye botón hamburguesa accesible cerrado inicialmente y MobileNavigation comparte el inventario sin duplicar', () => {
    const { PublicHeader, MobileNavigation } = layoutComponents

    const headerHtml = renderWithRouter('/', React.createElement(PublicHeader, null))

    const buttonMatch = headerHtml.match(/<button[^>]*aria-controls=[^>]*>/)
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

    const openMobileHtml = renderWithRouter(
      '/voluntariat',
      React.createElement(MobileNavigation, {
        id: 'mobile-panel-test',
        isOpen: true,
        onClose: () => {},
      }),
    )
    assert.doesNotMatch(openMobileHtml, /id="mobile-panel-test"[^>]*hidden/)
    assert.match(openMobileHtml, /<nav aria-label="Navegació principal mòbil">/)
    assert.doesNotMatch(openMobileHtml, /role="menu(item)?"/)
    assert.match(openMobileHtml, /<a[^>]*href="\/login"[^>]*>.*<span>Àrea privada<\/span><\/a>/)
    assert.equal((openMobileHtml.match(/aria-current="page"/g) ?? []).length, 1)
    assert.match(
      openMobileHtml,
      /<a aria-current="page"[^>]*href="\/voluntariat"[^>]*>Voluntariat<\/a>/,
    )
  })

  it('PublicFooter renderiza identidad, redes oficiales accesibles y seguras, Col·labora, Informació y copyright dinámico', () => {
    const { PublicFooter } = layoutComponents
    const currentYear = new Date().getFullYear()

    const html = renderWithRouter('/', React.createElement(PublicFooter, null))

    assert.match(html, /<footer\b/)
    assert.match(html, /src="\/assets\/logo-compact\.png"/)
    assert.match(html, /Volunta<span class="brandAccent">CAAD<\/span>/)
    assert.ok(html.replace(/<[^>]+>/g, '').includes('VoluntaCAAD'))
    assert.match(html, /Associació de voluntaris · Penedès i Garraf/)
    assert.match(
      html,
      /Associació de voluntariat compromesa amb el benestar dels animals del CAAD Penedès-Garraf\./,
    )
    assert.doesNotMatch(html, /pendent de validació institucional/i)

    const footerCss = readFileSync(
      join(
        process.cwd(),
        'frontend',
        'src',
        'components',
        'layout',
        'PublicFooter',
        'PublicFooter.module.css',
      ),
      'utf8',
    )
    assert.match(footerCss, /\.footer\s*\{[^}]*background-color:\s*var\(--color-surface\)/)
    assert.match(
      footerCss,
      /\.brandAccent\s*\{[^}]*color:\s*var\(--color-accent-raspberry-strong\)/,
    )
    assert.match(
      footerCss,
      /\.link:hover\s*\{[^}]*color:\s*var\(--color-accent-raspberry-strong\)/,
    )
    assert.match(html, /<nav aria-label="Col·labora"/)
    assert.match(html, /<nav aria-label="Informació"/)
    assert.match(html, /<a[^>]*href="\/voluntariat"[^>]*>Voluntariat<\/a>/)
    assert.match(html, /<a[^>]*href="\/socis"[^>]*>Fes-te soci<\/a>/)
    assert.match(html, /<a[^>]*href="\/socis#donacions"[^>]*>Donacions<\/a>/)
    assert.match(html, /<a[^>]*href="\/acollides"[^>]*>Acollides<\/a>/)
    assert.match(html, /<a[^>]*href="\/adopcions"[^>]*>Adopcions<\/a>/)
    assert.match(html, /<a[^>]*href="\/contacte"[^>]*>Contacte<\/a>/)
    assert.match(html, /<a[^>]*href="\/documents"[^>]*>Documents<\/a>/)
    assert.match(html, /<a[^>]*href="\/login"[^>]*>Àrea privada<\/a>/)
    assert.ok(html.includes(`© ${currentYear} VoluntaCAAD`))
    assert.doesNotMatch(html, /href="#"/)
    assert.doesNotMatch(html, /Canals oficials/)
    assert.doesNotMatch(html, /Informació legal/)

    assert.match(html, /<ul[^>]*aria-label="Xarxes socials de VoluntaCAAD"/)
    assert.match(
      html,
      /<a href="https:\/\/instagram\.com\/voluntacaad\/" target="_blank" rel="noopener noreferrer" aria-label="Instagram de VoluntaCAAD \(s&#x27;obre en una pestanya nova\)"/,
    )
    assert.match(
      html,
      /<a href="https:\/\/www\.facebook\.com\/voluntacaadpenedesgarraf" target="_blank" rel="noopener noreferrer" aria-label="Facebook de VoluntaCAAD \(s&#x27;obre en una pestanya nova\)"/,
    )
    assert.match(
      html,
      /<a href="https:\/\/wa\.me\/34623737360" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp de VoluntaCAAD \(s&#x27;obre en una pestanya nova\)"/,
    )

    const withoutSocialHtml = renderWithRouter(
      '/',
      React.createElement(PublicFooter, {
        socialChannels: { instagram: null, facebook: '', whatsapp: '   ' },
      }),
    )
    assert.doesNotMatch(withoutSocialHtml, /Xarxes socials de VoluntaCAAD/)
    assert.doesNotMatch(withoutSocialHtml, /href="https?:\/\//)

    const withExternalHtml = renderWithRouter(
      '/',
      React.createElement(PublicFooter, {
        socialLinks: [{ label: 'Instagram oficial', href: 'https://example.org/caad' }],
      }),
    )
    assert.match(withExternalHtml, /<h2 class="socialTitle">Canals oficials<\/h2>/)
    assert.match(withExternalHtml, /rel="noopener noreferrer"/)
    assert.match(withExternalHtml, /href="https:\/\/example\.org\/caad"/)
  })

  it('traduce PublicLayout, PublicHeader, PublicNavigation, MobileNavigation y PublicFooter al castellano manteniendo rutas y marca', () => {
    const { PublicHeader, MobileNavigation, PublicFooter } = layoutComponents
    const currentYear = new Date().getFullYear()

    const layoutEsHtml = renderWithRouter(
      '/',
      React.createElement(
        Routes,
        null,
        React.createElement(
          Route,
          { path: '/', element: React.createElement(PublicLayout) },
          React.createElement(Route, {
            index: true,
            element: React.createElement('div', null, 'CONTENIDO_CENTRAL'),
          }),
        ),
      ),
      'es',
    )
    assert.match(layoutEsHtml, />Saltar al contenido principal</)
    assert.match(layoutEsHtml, /<main id="main-content" tabindex="-1" class="main"/)
    assert.doesNotMatch(layoutEsHtml, /<main[^>]*lang="ca"/)

    const headerEsHtml = renderWithRouter('/voluntariat', React.createElement(PublicHeader, null), 'es')
    assert.match(headerEsHtml, /Volunta<span class="brandAccent">CAAD<\/span>/)
    assert.ok(headerEsHtml.replace(/<[^>]+>/g, '').includes('VoluntaCAAD'))
    assert.match(headerEsHtml, /Asociación de voluntarios · Penedès i Garraf/)
    assert.match(headerEsHtml, /<nav aria-label="Navegación principal"[^>]*>/)
    assert.match(headerEsHtml, /aria-label="Abrir el menú de navegación"/)
    assert.match(headerEsHtml, /<a[^>]*href="\/login"[^>]*>.*<span>Área privada<\/span><\/a>/)
    assert.match(headerEsHtml, /<a[^>]*href="\/"[^>]*>Inicio<\/a>/)
    assert.match(headerEsHtml, /<a aria-current="page"[^>]*href="\/voluntariat"[^>]*>Voluntariado<\/a>/)
    assert.match(headerEsHtml, /<a[^>]*href="\/acollides"[^>]*>Acogidas<\/a>/)
    assert.match(headerEsHtml, /<a[^>]*href="\/socis"[^>]*>Hazte socio<\/a>/)
    assert.match(headerEsHtml, /<a[^>]*href="\/adopcions"[^>]*>Adopciones<\/a>/)
    assert.match(headerEsHtml, /<a[^>]*href="\/documents"[^>]*>Documentos<\/a>/)
    assert.match(headerEsHtml, /<a[^>]*href="\/contacte"[^>]*>Contacto<\/a>/)

    const mobileEsHtml = renderWithRouter(
      '/socis',
      React.createElement(MobileNavigation, {
        id: 'mobile-panel-es',
        isOpen: true,
        onClose: () => {},
      }),
      'es',
    )
    assert.match(mobileEsHtml, /<nav aria-label="Navegación principal móvil">/)
    assert.match(mobileEsHtml, /<a aria-current="page"[^>]*href="\/socis"[^>]*>Hazte socio<\/a>/)
    assert.match(mobileEsHtml, /<a[^>]*href="\/login"[^>]*>.*<span>Área privada<\/span><\/a>/)

    const footerEsHtml = renderWithRouter('/', React.createElement(PublicFooter, null), 'es')
    assert.match(footerEsHtml, /Asociación de voluntarios · Penedès i Garraf/)
    assert.match(
      footerEsHtml,
      /Asociación de voluntariado comprometida con el bienestar de los animales del CAAD Penedès-Garraf\./,
    )
    assert.match(footerEsHtml, /<ul[^>]*aria-label="Redes sociales de VoluntaCAAD"/)
    assert.match(
      footerEsHtml,
      /aria-label="Instagram de VoluntaCAAD \(se abre en una pestaña nueva\)"/,
    )
    assert.match(footerEsHtml, /<nav aria-label="Colabora"/)
    assert.match(footerEsHtml, /<nav aria-label="Información"/)
    assert.match(footerEsHtml, /<a[^>]*href="\/voluntariat"[^>]*>Voluntariado<\/a>/)
    assert.match(footerEsHtml, /<a[^>]*href="\/socis"[^>]*>Hazte socio<\/a>/)
    assert.match(footerEsHtml, /<a[^>]*href="\/socis#donacions"[^>]*>Donaciones<\/a>/)
    assert.match(footerEsHtml, /<a[^>]*href="\/acollides"[^>]*>Acogidas<\/a>/)
    assert.match(footerEsHtml, /<a[^>]*href="\/adopcions"[^>]*>Adopciones<\/a>/)
    assert.match(footerEsHtml, /<a[^>]*href="\/contacte"[^>]*>Contacto<\/a>/)
    assert.match(footerEsHtml, /<a[^>]*href="\/documents"[^>]*>Documentos<\/a>/)
    assert.match(footerEsHtml, /<a[^>]*href="\/login"[^>]*>Área privada<\/a>/)
    assert.ok(footerEsHtml.includes(`© ${currentYear} VoluntaCAAD`))
  })

  it('HEADER-001: aplica cabecera sticky, z-index --z-sticky, scroll interno móvil, scroll-padding-top y SkipLink por encima', () => {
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
    const mobileCss = readFileSync(
      join(
        process.cwd(),
        'frontend',
        'src',
        'components',
        'layout',
        'MobileNavigation',
        'MobileNavigation.module.css',
      ),
      'utf8',
    )
    const layoutCss = readFileSync(
      join(process.cwd(), 'frontend', 'src', 'layouts', 'PublicLayout.module.css'),
      'utf8',
    )
    const baseCss = readFileSync(
      join(process.cwd(), 'frontend', 'src', 'styles', 'base.css'),
      'utf8',
    )
    const accessibilityCss = readFileSync(
      join(process.cwd(), 'frontend', 'src', 'styles', 'accessibility.css'),
      'utf8',
    )

    assert.match(headerCss, /\.header\s*\{[^}]*position:\s*sticky/)
    assert.match(headerCss, /\.header\s*\{[^}]*top:\s*0/)
    assert.match(headerCss, /\.header\s*\{[^}]*z-index:\s*var\(--z-sticky\)/)
    assert.match(headerCss, /\.header\s*\{[^}]*box-shadow:\s*var\(--shadow-sm\)/)
    assert.match(mobileCss, /\.panel\s*\{[^}]*max-height:\s*calc\(100dvh - var\(--public-header-offset\)\)/)
    assert.match(mobileCss, /\.panel\s*\{[^}]*overflow-y:\s*auto/)
    assert.doesNotMatch(layoutCss, /overflow:\s*(hidden|clip)/)
    assert.match(baseCss, /scroll-padding-top:\s*calc\(var\(--public-header-offset\)/)
    assert.match(accessibilityCss, /\.skip-link\s*\{[^}]*position:\s*fixed/)
    assert.match(accessibilityCss, /\.skip-link\s*\{[^}]*z-index:\s*var\(--z-toast\)/)
  })
})
