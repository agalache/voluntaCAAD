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

  const source = readFileSync(normalized, 'utf8')
    .replace(/import\.meta\.env/g, '({ DEV: false, VITE_APP_ENV: undefined })')
    .replace(/import\.meta\.glob\s*(?:<[^>]*>)?\s*\([\s\S]*?\)/g, '({})')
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

const { HomeHeroSection } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'pages', 'public', 'home', 'HomeHeroSection.tsx'),
) as {
  HomeHeroSection: React.ComponentType<{ photoSlot?: React.ReactNode }>
}

const { HomeHeroPhoto } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'pages', 'public', 'home', 'HomeHeroPhoto.tsx'),
) as {
  HomeHeroPhoto: React.ComponentType<{
    alt: string
    className?: string
    fallback?: React.ReactNode
    sources?: { src480: string; src768: string; src1200: string } | null
  }>
}

const { resolveHeroPhotoSources } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'pages', 'public', 'home', 'heroPhotoSources.ts'),
) as {
  resolveHeroPhotoSources: (
    assetMap: Record<string, string>,
  ) => { src480: string; src768: string; src1200: string } | null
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

function renderHero(language: 'ca' | 'es', withPhoto: boolean): string {
  const altText =
    language === 'ca'
      ? "Una voluntària comparteix un moment d'afecte amb un gos del CAAD durant un passeig."
      : 'Una voluntaria comparte un momento de cariño con un perro del CAAD durante un paseo.'

  const photoSlot = withPhoto
    ? React.createElement(HomeHeroPhoto, {
        alt: altText,
        className: 'image',
        sources: {
          src480: '/assets/hero-rubi-480.webp',
          src768: '/assets/hero-rubi-768.webp',
          src1200: '/assets/hero-rubi-1200.webp',
        },
      })
    : undefined

  return renderToStaticMarkup(
    React.createElement(
      MemoryRouter,
      { initialEntries: ['/'] },
      React.createElement(
        I18nProvider,
        { initialLanguage: language, syncDocumentLang: false, persistLanguage: false },
        React.createElement(HomeHeroSection, { photoSlot }),
      ),
    ),
  )
}

describe('Hero definitivo de la página de inicio (HomeHeroSection)', () => {
  it('renderiza en catalán con un único H1, textos aprobados, acciones semánticas e imagen responsive', () => {
    const html = renderHero('ca', true)

    assert.equal((html.match(/<h1\b/g) ?? []).length, 1)
    assert.match(html, /Voluntariat i benestar animal/)
    assert.match(
      html,
      /<h1[^>]*>Junts podem <span class="titleAccent">canviar les seves vides<\/span><\/h1>/,
    )
    assert.match(
      html,
      /Som una associació de voluntaris compromesa amb el benestar dels animals del CAAD del Penedès i Garraf\./,
    )
    assert.match(
      html,
      /<a class="[^"]*accentPrimary[^"]*" href="\/voluntariat"[^>]*><span>Fes-te voluntari<\/span><svg[^>]*aria-hidden="true"[^>]*focusable="false"/,
    )
    assert.match(html, /<a class="[^"]*accentSecondary[^"]*" href="\/socis"[^>]*>Fes-te soci<\/a>/)
    assert.match(html, /class="titleRule" aria-hidden="true"/)
    assert.match(html, /class="waveTransition"[^>]*aria-hidden="true"[^>]*focusable="false"/)
    assert.doesNotMatch(html, /<a[^>]*><button/)

    assert.match(html, /<img\b/)
    assert.match(html, /src="\/assets\/hero-rubi-768\.webp"/)
    assert.match(html, /hero-rubi-480\.webp 480w/)
    assert.match(html, /hero-rubi-768\.webp 768w/)
    assert.match(html, /hero-rubi-1200\.webp 1200w/)
    assert.match(html, /sizes="/)
    assert.match(html, /width="1200"/)
    assert.match(html, /height="900"/)
    assert.match(html, /decoding="async"/)
    assert.match(html, /fetchPriority="high"|fetchpriority="high"/i)
    assert.doesNotMatch(html, /loading="lazy"/)
    assert.match(
      html,
      /alt="Una voluntària comparteix un moment d&#x27;afecte amb un gos del CAAD durant un passeig\."/,
    )

    assert.doesNotMatch(html, /Ruta configurada:/)
    assert.doesNotMatch(html, /Ruta pública activa/)
    assert.doesNotMatch(html, /Pàgina principal pública provisional/)
  })

  it('renderiza en castellano con textos y alt traducidos', () => {
    const html = renderHero('es', true)

    assert.equal((html.match(/<h1\b/g) ?? []).length, 1)
    assert.match(html, /Voluntariado y bienestar animal/)
    assert.match(
      html,
      /<h1[^>]*>Juntos podemos <span class="titleAccent">cambiar sus vidas<\/span><\/h1>/,
    )
    assert.match(
      html,
      /Somos una asociación de voluntarios comprometida con el bienestar de los animales del CAAD del Penedès y Garraf\./,
    )
    assert.match(
      html,
      /<a[^>]*href="\/voluntariat"[^>]*><span>Hazte voluntario<\/span><svg[^>]*aria-hidden="true"/,
    )
    assert.match(html, /<a[^>]*href="\/socis"[^>]*>Hazte socio<\/a>/)
    assert.match(
      html,
      /alt="Una voluntaria comparte un momento de cariño con un perro del CAAD durante un paseo\."/,
    )
  })

  it('renderiza HomePage con bloque institucional alternativo cuando no hay fotografía autorizada (PRE/PRO)', () => {
    const html = renderToStaticMarkup(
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

    assert.equal((html.match(/<h1\b/g) ?? []).length, 1)
    assert.match(
      html,
      /<h1[^>]*>Junts podem <span class="titleAccent">canviar les seves vides<\/span><\/h1>/,
    )
    assert.match(html, /institutionalFallback/)
    assert.doesNotMatch(html, /<img[^>]*hero-rubi/)
    assert.doesNotMatch(html, /Ruta configurada:/)
  })

  it('conserva variantes previas de Button, añade accentPrimary/accentSecondary y actualiza catálogo DEV', () => {
    const primaryBtn = renderToStaticMarkup(
      React.createElement(Button, { variant: 'primary' }, 'Primario'),
    )
    const accentBtn = renderToStaticMarkup(
      React.createElement(Button, { variant: 'accentPrimary' }, 'Acento'),
    )
    const accentSecBtn = renderToStaticMarkup(
      React.createElement(Button, { variant: 'accentSecondary' }, 'Secundario'),
    )

    assert.match(primaryBtn, /class="button primary md"/)
    assert.match(accentBtn, /class="button accentPrimary md"/)
    assert.match(accentSecBtn, /class="button accentSecondary md"/)

    const catalogHtml = renderToStaticMarkup(
      React.createElement(
        MemoryRouter,
        { initialEntries: ['/dev/design-system'] },
        React.createElement(DesignSystemPage, null),
      ),
    )
    assert.match(catalogHtml, /Colores complementarios \(DEC-FE-007\)/)
    assert.match(catalogHtml, /--color-accent-raspberry-strong/)
    assert.match(catalogHtml, /accentPrimary/)
    assert.match(catalogHtml, /accentSecondary/)
  })

  it('verifica contrastes WCAG AA >= 4.5:1 para combinaciones esenciales de DEC-FE-007 en tokens.css', () => {
    const css = readFileSync(join(process.cwd(), 'frontend', 'src', 'styles', 'tokens.css'), 'utf8')
    const hexOf = (token: string): string => {
      const m = new RegExp(`${token}:\\s*(#[0-9a-fA-F]{3,6})`).exec(css)
      assert.ok(m, `Token ${token} no encontrado en tokens.css`)
      const raw = m[1].slice(1)
      return raw.length === 3 ? raw.split('').map((c) => c + c).join('') : raw
    }
    const lum = (hex: string) => {
      const [r, g, b] = [0, 2, 4]
        .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const ratio = (fgToken: string, bgHexOrToken: string) => {
      const fg = lum(hexOf(fgToken))
      const bg = lum(bgHexOrToken.startsWith('#') ? bgHexOrToken.slice(1) : hexOf(bgHexOrToken))
      return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05)
    }

    assert.ok(ratio('--color-accent-raspberry-strong', '#FFFFFF') >= 4.5)
    assert.ok(ratio('--color-accent-raspberry-hover', '#FFFFFF') >= 4.5)
    assert.ok(ratio('--color-accent-raspberry-strong', '#F1EBE5') >= 4.5)
    assert.ok(ratio('--color-accent-raspberry-strong', '--color-accent-raspberry-soft') >= 4.5)
    assert.ok(ratio('--color-accent-sage-strong', '--color-accent-sage-soft') >= 4.5)
    assert.ok(ratio('--color-accent-sage-strong', '#FFFFFF') >= 4.5)
    assert.ok(ratio('--color-accent-sage-hover', '#FFFFFF') >= 4.5)
    assert.ok(ratio('--color-accent-amber-strong', '--color-accent-amber-soft') >= 4.5)
    assert.ok(ratio('--color-accent-blue-strong', '--color-accent-blue-soft') >= 4.5)
    assert.ok(ratio('--palette-brown-900', '--color-accent-raspberry-soft') >= 4.5)
    assert.ok(ratio('--palette-brown-600', '--color-accent-raspberry-soft') >= 4.5)
  })

  it('resuelve recursos opcionales de HomeHeroPhoto y muestra fallback institucional en clon limpio sin WebP locales', () => {
    assert.equal(resolveHeroPhotoSources({}), null)
    assert.deepEqual(
      resolveHeroPhotoSources({
        '../../../assets/images/home/hero-rubi-480.webp': '/dev/480.webp',
        '../../../assets/images/home/hero-rubi-768.webp': '/dev/768.webp',
        '../../../assets/images/home/hero-rubi-1200.webp': '/dev/1200.webp',
      }),
      { src480: '/dev/480.webp', src768: '/dev/768.webp', src1200: '/dev/1200.webp' },
    )

    const fallbackHtml = renderToStaticMarkup(
      React.createElement(HomeHeroPhoto, {
        alt: 'Alt de prueba',
        fallback: React.createElement('div', { className: 'institutionalFallback' }, 'Placeholder'),
        sources: null,
      }),
    )
    assert.match(fallbackHtml, /institutionalFallback/)
    assert.doesNotMatch(fallbackHtml, /<img\b/)
  })

  it('regresión UI-001: todas las variantes de Button.module.css preservan color explícito en :hover:not(:disabled)', () => {
    const buttonCss = readFileSync(
      join(process.cwd(), 'frontend', 'src', 'components', 'ui', 'Button', 'Button.module.css'),
      'utf8',
    )

    for (const variant of [
      'primary',
      'secondary',
      'soft',
      'ghost',
      'danger',
      'accentPrimary',
      'accentSecondary',
      'accentSage',
      'accentInverse',
    ]) {
      const ruleMatch = new RegExp(`\\.${variant}:hover:not\\(:disabled\\)\\s*\\{([^}]+)\\}`).exec(
        buttonCss,
      )
      assert.ok(ruleMatch, `Falta regla :hover:not(:disabled) para .${variant}`)
      assert.match(
        ruleMatch[1],
        /(?:^|\s)color:\s*var\(--color-/,
        `.${variant}:hover:not(:disabled) debe declarar color explícito con design token`,
      )
    }
  })
})
