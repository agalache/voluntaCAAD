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

  const executableCode = transpiled.outputText.replace(
    /\bimport\.meta\.env\b/g,
    '({ DEV: false, VITE_APP_ENV: undefined })',
  )
  const fn = new Function('require', 'module', 'exports', executableCode)
  fn(localRequire, moduleObj, exportsObj)
  moduleCache.set(normalized, moduleObj.exports)
  return moduleObj.exports
}

const { AppRoutes } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'app', 'router.tsx'),
) as {
  AppRoutes: React.ComponentType<{
    devToolsEnabled?: boolean
    diagnosticsElement?: React.ReactElement
    designSystemElement?: React.ReactElement
  }>
}

const { PUBLIC_ROUTES, DEV_ROUTES } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'app', 'routePaths.ts'),
) as {
  PUBLIC_ROUTES: readonly string[]
  DEV_ROUTES: readonly string[]
}

const { resolvePageTitle, ScrollPositionStore, decodeHashId, observeAnchorScroll } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'app', 'navigationHelpers.ts'),
) as {
  resolvePageTitle: (
    pathname: string,
    devToolsEnabled: boolean,
    translateFn?: (key: string, params?: Record<string, string | number>) => string,
  ) => string
  ScrollPositionStore: new (maxEntries?: number) => {
    set: (key: string, y: number) => void
    get: (key: string) => number | undefined
    size: number
  }
  decodeHashId: (hash: string) => string | null
  observeAnchorScroll: (
    targetId: string,
    options?: Record<string, unknown>,
  ) => () => void
}

const { I18nProvider, translate } = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'i18n', 'index.ts'),
) as {
  I18nProvider: React.ComponentType<{
    children: React.ReactNode
    initialLanguage?: 'ca' | 'es'
    persistLanguage?: boolean
    syncDocumentLang?: boolean
  }>
  translate: (
    language: 'ca' | 'es',
    key: string,
    params?: Record<string, string | number>,
  ) => string
}

function renderRoute(
  path: string,
  devToolsEnabled = false,
  initialLanguage: 'ca' | 'es' = 'ca',
): string {
  return renderToStaticMarkup(
    React.createElement(
      I18nProvider,
      { initialLanguage, persistLanguage: false, syncDocumentLang: false },
      React.createElement(
        MemoryRouter,
        { initialEntries: [path] },
        React.createElement(AppRoutes, {
          devToolsEnabled,
          diagnosticsElement: React.createElement('div', null, 'DEV_DIAGNOSTICS_VIEW'),
          designSystemElement: React.createElement('div', null, 'DEV_DESIGN_SYSTEM_VIEW'),
        }),
      ),
    ),
  )
}

describe('Arquitectura de rutas con React Router (SSR con MemoryRouter)', () => {
  it('define el inventario completo de 8 rutas públicas y 2 rutas DEV', () => {
    assert.deepEqual([...PUBLIC_ROUTES], [
      '/',
      '/voluntariat',
      '/acollides',
      '/socis',
      '/adopcions',
      '/documents',
      '/contacte',
      '/login',
    ])
    assert.deepEqual([...DEV_ROUTES], ['/dev/diagnostics', '/dev/design-system'])
  })

  it('renderiza PublicLayout y la página definitiva correspondiente en todas las rutas públicas', () => {
    const expectations: Array<[string, RegExp, RegExp]> = [
      [
        '/',
        /<h1[^>]*>Junts podem <span[^>]*>canviar les seves vides<\/span><\/h1>/,
        /Com pots ajudar\?/,
      ],
      [
        '/voluntariat',
        /<h1[^>]*>El teu temps, <span[^>]*>la seva felicitat<\/span><\/h1>/,
        /Hi ha moltes maneres d&#x27;ajudar/,
      ],
      [
        '/acollides',
        /<h1[^>]*>Una llar temporal, <span[^>]*>una nova oportunitat<\/span><\/h1>/,
        /Què significa acollir\?/,
      ],
      [
        '/socis',
        /<h1[^>]*>La teva ajuda <span[^>]*>marca la diferència<\/span><\/h1>/,
        /Cada aportació compta/,
      ],
      [
        '/adopcions',
        /<h1[^>]*>La seva pròxima etapa, <span[^>]*>en família<\/span><\/h1>/,
        /Cada animal necessita el seu temps/,
      ],
      [
        '/documents',
        /<h1[^>]*>Documents de l&#x27;associació<\/h1>/,
        /Els documents estaran disponibles a mesura que es publiquin\./,
      ],
      [
        '/contacte',
        /<h1[^>]*>Parlem\?<\/h1>/,
        /Contacta amb nosaltres/,
      ],
      [
        '/login',
        /<h1[^>]*>Àrea privada<\/h1>/,
        />Properament</,
      ],
    ]

    for (const [route, expectedH1, expectedContent] of expectations) {
      const html = renderRoute(route, false)
      assert.match(html, /<header/)
      assert.match(html, /<main/)
      assert.match(html, /<footer/)
      assert.equal((html.match(/<h1\b/g) ?? []).length, 1, `H1 único esperado en ${route}`)
      assert.match(html, expectedH1)
      assert.match(html, expectedContent)
      assert.doesNotMatch(html, /Ruta configurada:/)
      assert.match(html, /aria-current="page"/)
    }
  })

  it('renderiza NotFoundPage definitiva en rutas desconocidas conservando PublicLayout', () => {
    for (const unknownPath of [
      '/ruta-inexistent',
      '/voluntariat/inexistent',
      '/qualsevol/altra/ruta',
    ]) {
      const html = renderRoute(unknownPath, false)
      assert.match(html, /<header\b/)
      assert.match(html, /<footer\b/)
      assert.match(html, /aria-hidden="true">404</)
      assert.match(html, /<h1[^>]*>No hem trobat aquesta pàgina<\/h1>/)
      assert.match(html, /Però encara hi ha moltes maneres de col·laborar amb nosaltres!/)
      assert.match(html, /<a[^>]*href="\/"[^>]*>Tornar a l&#x27;inici<\/a>/)
      assert.match(html, /<a[^>]*href="\/contacte"[^>]*>Contacta amb nosaltres<\/a>/)
    }
  })

  it('habilita /dev/diagnostics y /dev/design-system solo cuando devToolsEnabled=true', () => {
    assert.match(renderRoute('/dev/diagnostics', true), /DEV_DIAGNOSTICS_VIEW/)
    assert.match(renderRoute('/dev/design-system', true), /DEV_DESIGN_SYSTEM_VIEW/)

    assert.match(renderRoute('/dev/diagnostics', false), /No hem trobat aquesta pàgina/)
    assert.match(renderRoute('/dev/design-system', false), /No hem trobat aquesta pàgina/)
  })

  it('renderiza las ocho páginas públicas y NotFoundPage en castellano conservando rutas y sin lang="ca" en main', () => {
    const esExpectations: Array<[string, RegExp, RegExp]> = [
      [
        '/',
        /<h1[^>]*>Juntos podemos <span[^>]*>cambiar sus vidas<\/span><\/h1>/,
        /¿Cómo puedes ayudar\?/,
      ],
      [
        '/voluntariat',
        /<h1[^>]*>Tu tiempo, <span[^>]*>su felicidad<\/span><\/h1>/,
        /Hay muchas formas de ayudar/,
      ],
      [
        '/acollides',
        /<h1[^>]*>Un hogar temporal, <span[^>]*>una nueva oportunidad<\/span><\/h1>/,
        /¿Qué significa acoger\?/,
      ],
      [
        '/socis',
        /<h1[^>]*>Tu ayuda <span[^>]*>marca la diferencia<\/span><\/h1>/,
        /Cada aportación cuenta/,
      ],
      [
        '/adopcions',
        /<h1[^>]*>Su próxima etapa, <span[^>]*>en familia<\/span><\/h1>/,
        /Cada animal necesita su tiempo/,
      ],
      [
        '/documents',
        /<h1[^>]*>Documentos de la asociación<\/h1>/,
        /Los documentos estarán disponibles a medida que se publiquen\./,
      ],
      [
        '/contacte',
        /<h1[^>]*>¿Hablamos\?<\/h1>/,
        /Contacta con nosotros/,
      ],
      [
        '/login',
        /<h1[^>]*>Área privada<\/h1>/,
        />Próximamente</,
      ],
    ]

    for (const [route, expectedH1, expectedContent] of esExpectations) {
      const html = renderRoute(route, false, 'es')
      assert.equal((html.match(/<h1\b/g) ?? []).length, 1, `H1 único esperado en ${route} (ES)`)
      assert.match(html, expectedH1)
      assert.match(html, expectedContent)
      assert.doesNotMatch(html, /Ruta configurada:/)
      assert.doesNotMatch(html, /<main[^>]*lang="ca"/)
    }

    const notFoundEsHtml = renderRoute('/ruta-inexistent', false, 'es')
    assert.match(notFoundEsHtml, /aria-hidden="true">404</)
    assert.match(notFoundEsHtml, /<h1[^>]*>No hemos encontrado esta página<\/h1>/)
    assert.match(notFoundEsHtml, /¡Pero todavía hay muchas maneras de colaborar con nosotros!/)
    assert.match(notFoundEsHtml, /<a[^>]*href="\/"[^>]*>Volver al inicio<\/a>/)
    assert.match(notFoundEsHtml, /<a[^>]*href="\/contacte"[^>]*>Contacta con nosotros<\/a>/)
  })

  it('verifica estados funcionales de pre-publicación (documentos sin URL, login informativo, contacto sin formulario) y enlaces externos seguros', () => {
    for (const [lang, comingSoonText] of [
      ['ca', 'Properament'],
      ['es', 'Próximamente'],
    ] as const) {
      const docsHtml = renderRoute('/documents', false, lang)
      assert.equal(
        (docsHtml.match(new RegExp(`>${comingSoonText}<`, 'g')) ?? []).length,
        4,
        `Los 4 documentos deben mostrar ${comingSoonText} mientras url sea null`,
      )
      assert.doesNotMatch(docsHtml, /class="[^"]*downloadLink[^"]*"/)

      const loginHtml = renderRoute('/login', false, lang)
      assert.match(loginHtml, new RegExp(`>${comingSoonText}<`))
      assert.match(loginHtml, /<a[^>]*href="\/"/)
      assert.doesNotMatch(loginHtml, /<(form|input|select|textarea)\b/i)

      const contactHtml = renderRoute('/contacte', false, lang)
      assert.match(contactHtml, /href="mailto:voluntacaad\.penedes@gmail\.com"/)
      assert.match(contactHtml, /href="https:\/\/wa\.me\/34623737360"/)
      assert.doesNotMatch(contactHtml, /<(form|input|select|textarea)\b/i)
    }

    const allPublicPaths = ['/', '/voluntariat', '/acollides', '/socis', '/adopcions', '/documents', '/contacte', '/login']
    for (const path of allPublicPaths) {
      const html = renderRoute(path, false, 'ca')
      assert.doesNotMatch(html, /href=""|href="#"/)
      assert.doesNotMatch(html, /wordpress/i)

      const anchors = html.match(/<a\b[^>]*>/g) ?? []
      const externalAnchors = anchors.filter(
        (tag) => /href="https?:\/\//.test(tag) || /target="_blank"/.test(tag),
      )
      for (const anchorTag of externalAnchors) {
        assert.match(
          anchorTag,
          /target="_blank"/,
          `Enlace externo sin target="_blank" en ${path}: ${anchorTag}`,
        )
        assert.match(
          anchorTag,
          /rel="noopener noreferrer"/,
          `Enlace externo sin rel="noopener noreferrer" en ${path}: ${anchorTag}`,
        )
      }
    }
  })

  it('resuelve títulos dinámicos de rutas públicas, 404 y DEV según entorno e idioma', () => {
    assert.equal(resolvePageTitle('/', false), 'VoluntaCAAD')
    assert.equal(resolvePageTitle('/voluntariat', false), 'Voluntariat · VoluntaCAAD')
    assert.equal(resolvePageTitle('/acollides', false), 'Acollides · VoluntaCAAD')
    assert.equal(resolvePageTitle('/socis', false), 'Fes-te soci · VoluntaCAAD')
    assert.equal(resolvePageTitle('/adopcions', false), 'Adopcions · VoluntaCAAD')
    assert.equal(resolvePageTitle('/documents', false), 'Documents · VoluntaCAAD')
    assert.equal(resolvePageTitle('/contacte', false), 'Contacte · VoluntaCAAD')
    assert.equal(resolvePageTitle('/login', false), 'Àrea privada · VoluntaCAAD')
    assert.equal(resolvePageTitle('/inexistent', false), 'Pàgina no trobada · VoluntaCAAD')

    const tEs = (key: string, params?: Record<string, string | number>) =>
      translate('es', key, params)
    assert.equal(resolvePageTitle('/', false, tEs), 'VoluntaCAAD')
    assert.equal(resolvePageTitle('/voluntariat', false, tEs), 'Voluntariado · VoluntaCAAD')
    assert.equal(resolvePageTitle('/acollides', false, tEs), 'Acogidas · VoluntaCAAD')
    assert.equal(resolvePageTitle('/socis', false, tEs), 'Hazte socio · VoluntaCAAD')
    assert.equal(resolvePageTitle('/adopcions', false, tEs), 'Adopciones · VoluntaCAAD')
    assert.equal(resolvePageTitle('/documents', false, tEs), 'Documentos · VoluntaCAAD')
    assert.equal(resolvePageTitle('/contacte', false, tEs), 'Contacto · VoluntaCAAD')
    assert.equal(resolvePageTitle('/login', false, tEs), 'Área privada · VoluntaCAAD')
    assert.equal(resolvePageTitle('/inexistent', false, tEs), 'Página no encontrada · VoluntaCAAD')

    assert.equal(resolvePageTitle('/dev/diagnostics', true), 'Diagnòstic DEV · VoluntaCAAD')
    assert.equal(resolvePageTitle('/dev/design-system', true), 'Sistema de disseny DEV · VoluntaCAAD')
    assert.equal(resolvePageTitle('/dev/diagnostics', true, tEs), 'Diagnòstic DEV · VoluntaCAAD')
    assert.equal(resolvePageTitle('/dev/design-system', true, tEs), 'Sistema de disseny DEV · VoluntaCAAD')
    assert.equal(resolvePageTitle('/dev/diagnostics', false), 'Pàgina no trobada · VoluntaCAAD')
    assert.equal(resolvePageTitle('/dev/design-system', false, tEs), 'Página no encontrada · VoluntaCAAD')
  })

  it('gestiona ScrollPositionStore acotado y decodificación de anclas', () => {
    const store = new ScrollPositionStore(2)
    store.set('k1', 100)
    store.set('k2', 250)
    store.set('k3', 400)
    assert.equal(store.size, 2)
    assert.equal(store.get('k1'), undefined)
    assert.equal(store.get('k2'), 250)
    assert.equal(store.get('k3'), 400)

    assert.equal(decodeHashId('#sec-botones'), 'sec-botones')
    assert.equal(decodeHashId('#'), null)
    assert.equal(decodeHashId(''), null)
  })

  it('mantiene compatibilidad temporal de /?view=design-system en DEV y la ignora en PRE/PRO', () => {
    const devHtml = renderRoute('/?view=design-system', true)
    assert.doesNotMatch(devHtml, /<h1[^>]*>Junts podem <span[^>]*>canviar les seves vides<\/span><\/h1>/)

    const prodHtml = renderRoute('/?view=design-system', false)
    assert.match(prodHtml, /<h1[^>]*>Junts podem <span[^>]*>canviar les seves vides<\/span><\/h1>/)
    assert.doesNotMatch(prodHtml, /DEV_DESIGN_SYSTEM_VIEW/)
  })

  it('observeAnchorScroll desplaza de inmediato si el destino ya existe sin crear observador', () => {
    let scrolled = 0
    let observerCreated = 0

    const cancel = observeAnchorScroll('sec-botones', {
      scheduleFrame: (cb: () => void) => {
        cb()
        return 1
      },
      cancelFrame: () => {},
      getElementById: (id: string) =>
        id === 'sec-botones' ? { scrollIntoView: () => { scrolled += 1 } } : null,
      createObserver: () => {
        observerCreated += 1
        return { observe: () => {}, disconnect: () => {} }
      },
    })

    assert.equal(scrolled, 1)
    assert.equal(observerCreated, 0)
    cancel()
  })

  it('observeAnchorScroll espera al montaje diferido, desconecta al encontrar el destino y evita scrolls tardíos', () => {
    let mounted = false
    let scrolled = 0
    let disconnected = 0
    let userCancelUnregistered = 0
    let triggerMutation: (() => void) | null = null

    const cancel = observeAnchorScroll('sec-botones', {
      maxWaitMs: 1000,
      rootNode: {},
      scheduleFrame: (cb: () => void) => {
        cb()
        return 1
      },
      cancelFrame: () => {},
      getElementById: (id: string) =>
        mounted && id === 'sec-botones'
          ? { scrollIntoView: () => { scrolled += 1 } }
          : null,
      createObserver: (onMutation: () => void) => {
        triggerMutation = onMutation
        return {
          observe: () => {},
          disconnect: () => {
            disconnected += 1
          },
        }
      },
      registerUserCancel: () => () => {
        userCancelUnregistered += 1
      },
    })

    assert.equal(scrolled, 0)
    assert.equal(disconnected, 0)

    mounted = true
    ;(triggerMutation as unknown as (() => void) | null)?.()

    assert.equal(scrolled, 1)
    assert.equal(disconnected, 1)
    assert.equal(userCancelUnregistered, 1)
    cancel()
  })

  it('observeAnchorScroll cancela la observación al cambiar de ruta o ante interacción manual del usuario', () => {
    let mounted = false
    let scrolled = 0
    let disconnected = 0
    let triggerMutation: (() => void) | null = null
    let triggerUserCancel: (() => void) | null = null

    const cancelOnRouteChange = observeAnchorScroll('sec-formularios', {
      maxWaitMs: 1000,
      rootNode: {},
      scheduleFrame: (cb: () => void) => {
        cb()
        return 1
      },
      cancelFrame: () => {},
      getElementById: () =>
        mounted ? { scrollIntoView: () => { scrolled += 1 } } : null,
      createObserver: (onMutation: () => void) => {
        triggerMutation = onMutation
        return {
          observe: () => {},
          disconnect: () => {
            disconnected += 1
          },
        }
      },
      registerUserCancel: () => () => {},
    })

    cancelOnRouteChange()
    mounted = true
    ;(triggerMutation as unknown as (() => void) | null)?.()
    assert.equal(disconnected, 1)
    assert.equal(scrolled, 0)

    mounted = false
    observeAnchorScroll('sec-layout-contenidors', {
      maxWaitMs: 1000,
      rootNode: {},
      scheduleFrame: (cb: () => void) => {
        cb()
        return 2
      },
      cancelFrame: () => {},
      getElementById: () =>
        mounted ? { scrollIntoView: () => { scrolled += 1 } } : null,
      createObserver: (onMutation: () => void) => {
        triggerMutation = onMutation
        return {
          observe: () => {},
          disconnect: () => {
            disconnected += 1
          },
        }
      },
      registerUserCancel: (cancel: () => void) => {
        triggerUserCancel = cancel
        return () => {}
      },
    })

    ;(triggerUserCancel as unknown as (() => void) | null)?.()
    mounted = true
    ;(triggerMutation as unknown as (() => void) | null)?.()
    assert.equal(disconnected, 2)
    assert.equal(scrolled, 0)
  })
})
