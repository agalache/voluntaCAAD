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

const uiBundle = loadTsModule(
  join(process.cwd(), 'frontend', 'src', 'components', 'ui', 'index.ts'),
) as Record<string, any>

function render(element: React.ReactElement): string {
  return renderToStaticMarkup(element)
}

describe('Biblioteca de componentes UI reutilizables (renderizado SSR)', () => {
  it('Logo renderiza variantes, resolución esperada por tamaño, alt y modo decorativo (REV-002)', () => {
    const { Logo } = uiBundle
    const fullLgHtml = render(
      React.createElement(Logo, {
        variant: 'full',
        size: 'lg',
        alt: 'Logotipo oficial',
      }),
    )
    assert.match(fullLgHtml, /src="\/assets\/logo-full\.png"/)
    assert.match(fullLgHtml, /alt="Logotipo oficial"/)
    assert.match(fullLgHtml, /width="72"/)
    assert.match(fullLgHtml, /height="72"/)

    const compactMdHtml = render(
      React.createElement(Logo, {
        variant: 'compact',
        size: 'md',
        alt: 'Logotipo compacto',
      }),
    )
    assert.match(compactMdHtml, /src="\/assets\/logo-compact\.png"/)
    assert.match(compactMdHtml, /width="48"/)

    const decorativeHtml = render(
      React.createElement(Logo, {
        variant: 'icon',
        size: 'sm',
        decorative: true,
      }),
    )
    assert.match(decorativeHtml, /src="\/assets\/logo-icon\.png"/)
    assert.match(decorativeHtml, /alt=""/)
    assert.match(decorativeHtml, /aria-hidden="true"/)
    assert.match(decorativeHtml, /width="32"/)
  })

  it('Button usa type="button" por defecto, respeta fullWidth y gestiona loading y disabled (REV-003)', () => {
    const { Button } = uiBundle
    const defaultHtml = render(React.createElement(Button, null, 'Guardar'))
    assert.match(defaultHtml, /type="button"/)
    assert.match(defaultHtml, /class="button primary md"/)
    assert.doesNotMatch(defaultHtml, /fullWidth/)
    assert.match(defaultHtml, />Guardar</)

    const explicitFalseHtml = render(
      React.createElement(Button, { fullWidth: false }, 'Ajustado'),
    )
    assert.match(explicitFalseHtml, /class="button primary md"/)
    assert.doesNotMatch(explicitFalseHtml, /fullWidth/)

    const fullWidthHtml = render(
      React.createElement(Button, { fullWidth: true }, 'Ancho completo'),
    )
    assert.match(fullWidthHtml, /class="button primary md fullWidth"/)

    const loadingHtml = render(
      React.createElement(
        Button,
        { loading: true, loadingText: 'Enviando...' },
        'Enviar',
      ),
    )
    assert.match(loadingHtml, /disabled=""/)
    assert.match(loadingHtml, /aria-busy="true"/)
    assert.match(loadingHtml, /Enviando\.\.\./)

    const buttonCss = readFileSync(
      join(process.cwd(), 'frontend', 'src', 'components', 'ui', 'Button', 'Button.module.css'),
      'utf8',
    )
    assert.match(buttonCss, /\.button\s*\{[^}]*width:\s*fit-content;/s)
    assert.match(buttonCss, /\.fullWidth\s*\{[^}]*width:\s*100%;/s)
  })

  it('Badge renderiza variantes semánticas y contenido', () => {
    const { Badge } = uiBundle
    const gppHtml = render(React.createElement(Badge, { variant: 'gpp' }, 'GPP'))
    assert.match(gppHtml, /class="badge gpp"/)
    assert.match(gppHtml, />GPP</)
  })

  it('FormField conecta label, hint, error, Input, Select, Textarea y Checkbox con IDs únicos', () => {
    const { FormField, Input, Select, Textarea, Checkbox } = uiBundle

    const inputHtml = render(
      React.createElement(
        FormField,
        {
          id: 'email-field',
          label: 'Correo',
          hint: 'Usa tu correo habitual',
          error: 'Formato inválido',
          required: true,
        },
        React.createElement(Input, {
          type: 'email',
          name: 'email',
          'aria-describedby': 'extra-note',
        }),
      ),
    )
    assert.match(inputHtml, /for="email-field"/)
    assert.match(inputHtml, /id="email-field"/)
    assert.match(
      inputHtml,
      /aria-describedby="email-field-hint email-field-error extra-note"/,
    )
    assert.match(inputHtml, /aria-invalid="true"/)
    assert.match(inputHtml, /required=""/)
    assert.match(inputHtml, /role="alert"/)

    const multiHtml = render(
      React.createElement(
        React.Fragment,
        null,
        React.createElement(
          FormField,
          { label: 'Campo A' },
          React.createElement(Input, { name: 'a' }),
        ),
        React.createElement(
          FormField,
          { label: 'Campo B' },
          React.createElement(Input, { name: 'b' }),
        ),
      ),
    )
    const ids = [...multiHtml.matchAll(/<input[^>]*id="([^"]+)"/g)].map((m) => m[1])
    assert.equal(ids.length, 2)
    assert.notEqual(ids[0], ids[1])

    const selectHtml = render(
      React.createElement(
        FormField,
        { id: 'role-field', label: 'Rol' },
        React.createElement(Select, {
          placeholder: 'Selecciona una opción',
          options: [
            { value: 'vol', label: 'Voluntario' },
            { value: 'soc', label: 'Socio' },
          ],
        }),
      ),
    )
    assert.match(selectHtml, /<select[^>]*id="role-field"/)
    assert.match(selectHtml, /Selecciona una opción/)
    assert.match(selectHtml, /value="vol"/)

    const textareaHtml = render(
      React.createElement(
        FormField,
        { id: 'notes-field', label: 'Notas' },
        React.createElement(Textarea, { rows: 5 }),
      ),
    )
    assert.match(textareaHtml, /<textarea[^>]*id="notes-field"/)
    assert.match(textareaHtml, /rows="5"/)

    const checkboxHtml = render(
      React.createElement(Checkbox, {
        id: 'terms-check',
        label: 'Acepto las condiciones',
        description: 'Lectura obligatoria',
      }),
    )
    assert.match(checkboxHtml, /type="checkbox"/)
    assert.match(checkboxHtml, /id="terms-check"/)
    assert.match(checkboxHtml, /aria-describedby="terms-check-description"/)
  })

  it('Alert distingue entre avisos estáticos y dinámicos (live)', () => {
    const { Alert } = uiBundle

    const staticHtml = render(
      React.createElement(Alert, { variant: 'info', title: 'Aviso' }, 'Mensaje estático'),
    )
    assert.doesNotMatch(staticHtml, /role="alert"/)
    assert.doesNotMatch(staticHtml, /role="status"/)
    assert.match(staticHtml, /Mensaje estático/)

    const assertiveHtml = render(
      React.createElement(
        Alert,
        { variant: 'error', live: 'assertive' },
        'Error crítico',
      ),
    )
    assert.match(assertiveHtml, /role="alert"/)
  })

  it('LoadingState, EmptyState y ErrorState renderizan sus atributos de accesibilidad y acciones', () => {
    const { LoadingState, EmptyState, ErrorState, Button } = uiBundle

    const loadingHtml = render(
      React.createElement(LoadingState, {
        label: 'Cargando datos',
        description: 'Espera un momento',
      }),
    )
    assert.match(loadingHtml, /role="status"/)
    assert.match(loadingHtml, /aria-busy="true"/)
    assert.match(loadingHtml, /Cargando datos/)

    const emptyHtml = render(
      React.createElement(EmptyState, {
        title: 'Sin resultados',
        description: 'No hay elementos',
        actions: React.createElement(Button, null, 'Actualizar'),
      }),
    )
    assert.match(emptyHtml, /Sin resultados/)
    assert.match(emptyHtml, /Actualizar/)

    const errorHtml = render(
      React.createElement(ErrorState, {
        title: 'Fallo de carga',
        description: 'Inténtalo de nuevo',
        retryLabel: 'Reintentar',
        onRetry: () => {},
      }),
    )
    assert.match(errorHtml, /role="alert"/)
    assert.match(errorHtml, /Fallo de carga/)
    assert.match(errorHtml, /Reintentar/)
  })
})
