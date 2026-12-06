import assert from 'node:assert/strict'
import { readFileSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, resolve } from 'node:path'
import { describe, it } from 'node:test'

const req = createRequire(join(process.cwd(), 'frontend', 'package.json'))
const ts = req('typescript') as typeof import('typescript')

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

const { translate, isValidLanguage } = loadModule(
  join(process.cwd(), 'frontend', 'src', 'i18n', 'translationHelpers.ts'),
) as {
  translate: (
    language: string,
    key: string,
    params?: Record<string, string | number>,
  ) => string
  isValidLanguage: (value: unknown) => boolean
}

describe('Resolución e interpolación de traducciones (translate)', () => {
  it('recupera traducciones en catalán y castellano incluyendo claves anidadas', () => {
    assert.equal(translate('ca', 'navigation.home'), 'Inici')
    assert.equal(translate('es', 'navigation.home'), 'Inicio')
    assert.equal(translate('ca', 'pages.home.hero.titleStart'), 'Junts podem')
    assert.equal(translate('ca', 'pages.home.hero.titleAccent'), 'canviar les seves vides')
    assert.equal(translate('es', 'pages.home.hero.titleStart'), 'Juntos podemos')
    assert.equal(translate('es', 'pages.home.hero.titleAccent'), 'cambiar sus vidas')
    assert.equal(translate('ca', 'accessibility.languages.ca'), 'Català')
    assert.equal(translate('es', 'accessibility.languages.es'), 'Castellano')
  })

  it('interpola variables string, numéricas, valor cero, caracteres especiales y valores con {{...}}', () => {
    assert.equal(
      translate('ca', 'footer.copyright', { year: 2026 }),
      '© 2026 VoluntaCAAD',
    )
    assert.equal(
      translate('ca', 'footer.copyright', { year: 0 }),
      '© 0 VoluntaCAAD',
    )
    assert.equal(
      translate('es', 'metadata.pageTitlePattern', { page: 'Inicio' }),
      'Inicio · VoluntaCAAD',
    )
    assert.equal(
      translate('ca', 'metadata.pageTitlePattern', {
        page: 'Àrea d’acollides · <script>alert(1)</script>',
      }),
      'Àrea d’acollides · <script>alert(1)</script> · VoluntaCAAD',
    )
    assert.equal(
      translate('ca', 'metadata.pageTitlePattern', {
        page: '{{year}}',
        year: 2099,
      }),
      '{{year}} · VoluntaCAAD',
    )
  })

  it('conserva el marcador literal cuando falta una variable e ignora variables adicionales', () => {
    assert.equal(translate('ca', 'footer.copyright'), '© {{year}} VoluntaCAAD')
    assert.equal(
      translate('es', 'footer.copyright', { year: 2026, extra: 'ignorado' }),
      '© 2026 VoluntaCAAD',
    )
  })

  it('aplica fallback seguro ante idioma inválido, clave inexistente y propiedades de prototipo', () => {
    assert.equal(isValidLanguage('ca'), true)
    assert.equal(isValidLanguage('es'), true)
    assert.equal(isValidLanguage('fr'), false)

    assert.equal(translate('fr', 'navigation.home'), 'Inici')
    assert.equal(translate('ca', 'navigation.noExiste'), '[navigation.noExiste]')
    assert.equal(translate('ca', 'toString'), '[toString]')
    assert.equal(translate('ca', 'constructor'), '[constructor]')
    assert.equal(translate('ca', '__proto__'), '[__proto__]')
    assert.equal(translate('ca', 'navigation.valueOf'), '[navigation.valueOf]')
  })

  it('rechaza en TypeScript claves inválidas, grupos intermedios, idiomas no permitidos y tipos de variables incorrectos', () => {
    const probePath = join(process.cwd(), 'frontend', 'src', 'i18n', '__api_probe__.ts')
    const probeSource = `
      import { translate, type Language } from './index'
      export const ok = translate('ca', 'footer.copyright', { year: 2026 })
      export const badKey = translate('ca', 'navigation.missing')
      export const badGroup = translate('ca', 'navigation')
      export const badLang = translate('fr' as const, 'navigation.home')
      export const badParam = translate('ca', 'footer.copyright', { year: true })
      export const checkLang: Language = 'es'
    `

    const tsconfigRaw = readFileSync(
      join(process.cwd(), 'frontend', 'tsconfig.app.json'),
      'utf8',
    )
    const parsed = ts.parseConfigFileTextToJson(
      join(process.cwd(), 'frontend', 'tsconfig.app.json'),
      tsconfigRaw,
    )
    const configResult = ts.parseJsonConfigFileContent(
      parsed.config,
      ts.sys,
      join(process.cwd(), 'frontend'),
    )

    const defaultHost = ts.createCompilerHost(configResult.options)
    const customHost: typeof defaultHost = {
      ...defaultHost,
      fileExists: (fileName) =>
        fileName === probePath ? true : defaultHost.fileExists(fileName),
      readFile: (fileName) =>
        fileName === probePath ? probeSource : defaultHost.readFile(fileName),
      getSourceFile: (fileName, languageVersion, onError, shouldCreateNewSourceFile) => {
        if (fileName === probePath) {
          return ts.createSourceFile(fileName, probeSource, languageVersion)
        }
        return defaultHost.getSourceFile(
          fileName,
          languageVersion,
          onError,
          shouldCreateNewSourceFile,
        )
      },
    }

    const indexPath = join(process.cwd(), 'frontend', 'src', 'i18n', 'index.ts')
    const program = ts.createProgram([indexPath, probePath], configResult.options, customHost)
    const probeErrors = ts
      .getPreEmitDiagnostics(program)
      .filter((d) => d.file?.fileName === probePath)

    assert.equal(probeErrors.length, 4)
  })
})
