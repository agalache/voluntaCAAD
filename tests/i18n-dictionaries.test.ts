import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { describe, it } from 'node:test'

const req = createRequire(join(process.cwd(), 'frontend', 'package.json'))
const ts = req('typescript') as typeof import('typescript')

const CA_PATH = join(process.cwd(), 'frontend', 'src', 'i18n', 'locales', 'ca.json')
const ES_PATH = join(process.cwd(), 'frontend', 'src', 'i18n', 'locales', 'es.json')
const CONFIG_PATH = join(process.cwd(), 'frontend', 'src', 'i18n', 'config.ts')
const TYPES_PATH = join(process.cwd(), 'frontend', 'src', 'i18n', 'types.ts')

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function flattenDictionary(
  obj: Record<string, unknown>,
  prefix = '',
): Map<string, string> {
  const result = new Map<string, string>()

  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key
    if (typeof value === 'string') {
      result.set(fullKey, value)
    } else if (isPlainObject(value)) {
      for (const [nestedKey, nestedValue] of flattenDictionary(value, fullKey)) {
        result.set(nestedKey, nestedValue)
      }
    } else {
      throw new Error(`Valor no válido en clave "${fullKey}": se esperaba string u objeto`)
    }
  }

  return result
}

function extractVariables(text: string): string[] {
  const withoutValid = text.replace(/\{\{[a-zA-Z0-9_]+\}\}/g, '')
  if (withoutValid.includes('{') || withoutValid.includes('}')) {
    throw new Error(`Marcador de variable malformado en: "${text}"`)
  }
  const matches = text.match(/\{\{([a-zA-Z0-9_]+)\}\}/g) ?? []
  return matches.map((m) => m.slice(2, -2)).sort()
}

function findDuplicateJsonKeys(rawJson: string): string[] {
  const duplicates: string[] = []
  let index = 0
  const len = rawJson.length

  function skipWhitespace() {
    while (index < len && /\s/.test(rawJson[index])) index++
  }

  function readString(): string {
    index++ // skip opening "
    let out = ''
    while (index < len) {
      const ch = rawJson[index]
      if (ch === '\\') {
        out += ch + (rawJson[index + 1] ?? '')
        index += 2
        continue
      }
      if (ch === '"') {
        index++
        return JSON.parse(`"${out}"`) as string
      }
      out += ch
      index++
    }
    throw new Error('Cadena JSON sin cerrar')
  }

  function scanValue(path: string) {
    skipWhitespace()
    const ch = rawJson[index]
    if (ch === '{') {
      index++
      const seen = new Set<string>()
      skipWhitespace()
      if (rawJson[index] === '}') {
        index++
        return
      }
      while (index < len) {
        skipWhitespace()
        const key = readString()
        const fullPath = path ? `${path}.${key}` : key
        if (seen.has(key)) {
          duplicates.push(fullPath)
        }
        seen.add(key)
        skipWhitespace()
        if (rawJson[index] !== ':') throw new Error(`Se esperaba ':' en ${fullPath}`)
        index++
        scanValue(fullPath)
        skipWhitespace()
        if (rawJson[index] === ',') {
          index++
          continue
        }
        if (rawJson[index] === '}') {
          index++
          return
        }
        throw new Error(`Se esperaba ',' o '}' en ${fullPath}`)
      }
    } else if (ch === '[') {
      index++
      skipWhitespace()
      if (rawJson[index] === ']') {
        index++
        return
      }
      while (index < len) {
        scanValue(path)
        skipWhitespace()
        if (rawJson[index] === ',') {
          index++
          continue
        }
        if (rawJson[index] === ']') {
          index++
          return
        }
        throw new Error(`Se esperaba ',' o ']' en ${path}`)
      }
    } else if (ch === '"') {
      readString()
    } else {
      while (index < len && !/[\s,}\]]/.test(rawJson[index])) index++
    }
  }

  scanValue('')
  return duplicates
}

function validateDictionaryPair(
  rawCa: string,
  rawEs: string,
): { caLeaves: Map<string, string>; esLeaves: Map<string, string> } {
  const caDuplicates = findDuplicateJsonKeys(rawCa)
  assert.deepEqual(caDuplicates, [], `Claves duplicadas en ca.json: ${caDuplicates.join(', ')}`)

  const esDuplicates = findDuplicateJsonKeys(rawEs)
  assert.deepEqual(esDuplicates, [], `Claves duplicadas en es.json: ${esDuplicates.join(', ')}`)

  const caObj = JSON.parse(rawCa) as unknown
  const esObj = JSON.parse(rawEs) as unknown
  assert.ok(isPlainObject(caObj), 'ca.json debe ser un objeto raíz')
  assert.ok(isPlainObject(esObj), 'es.json debe ser un objeto raíz')

  const caLeaves = flattenDictionary(caObj)
  const esLeaves = flattenDictionary(esObj)

  const missingInEs = [...caLeaves.keys()].filter((k) => !esLeaves.has(k))
  const extraInEs = [...esLeaves.keys()].filter((k) => !caLeaves.has(k))
  assert.deepEqual(missingInEs, [], `Claves ausentes en es.json: ${missingInEs.join(', ')}`)
  assert.deepEqual(extraInEs, [], `Claves adicionales en es.json: ${extraInEs.join(', ')}`)

  for (const [key, caValue] of caLeaves) {
    const esValue = esLeaves.get(key)
    assert.ok(esValue !== undefined)
    assert.ok(caValue.trim().length > 0, `Traducción vacía en ca.json: ${key}`)
    assert.ok(esValue.trim().length > 0, `Traducción vacía en es.json: ${key}`)

    const caVars = extractVariables(caValue)
    const esVars = extractVariables(esValue)
    assert.deepEqual(
      esVars,
      caVars,
      `Variables inconsistentes en "${key}": CA=[${caVars.join(',')}] vs ES=[${esVars.join(',')}]`,
    )
  }

  return { caLeaves, esLeaves }
}

function loadConfigModule(): {
  DEFAULT_LANGUAGE: string
  SUPPORTED_LANGUAGES: readonly string[]
  LANGUAGE_LOCALES: Record<string, string>
  LANGUAGE_STORAGE_KEY: string
} {
  const source = readFileSync(CONFIG_PATH, 'utf8')
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  })
  const mod = { exports: {} as Record<string, unknown> }
  const fn = new Function('exports', 'module', transpiled.outputText)
  fn(mod.exports, mod)
  return mod.exports as {
    DEFAULT_LANGUAGE: string
    SUPPORTED_LANGUAGES: readonly string[]
    LANGUAGE_LOCALES: Record<string, string>
    LANGUAGE_STORAGE_KEY: string
  }
}

describe('Diccionarios y tipado i18n (CA/ES)', () => {
  it('valida sintaxis JSON, ausencia de duplicados, paridad estructural, valores no vacíos y variables', () => {
    const rawCa = readFileSync(CA_PATH, 'utf8')
    const rawEs = readFileSync(ES_PATH, 'utf8')
    const { caLeaves, esLeaves } = validateDictionaryPair(rawCa, rawEs)

    assert.equal(caLeaves.size, esLeaves.size)
    assert.ok(caLeaves.size >= 50)
    assert.equal(caLeaves.get('navigation.home'), 'Inici')
    assert.equal(esLeaves.get('navigation.home'), 'Inicio')
    assert.equal(caLeaves.get('notFound.title'), 'No hem trobat aquesta pàgina')
    assert.equal(esLeaves.get('notFound.title'), 'No hemos encontrado esta página')
    assert.equal(caLeaves.get('footer.copyright'), '© {{year}} VoluntaCAAD')
    assert.equal(esLeaves.get('footer.copyright'), '© {{year}} VoluntaCAAD')
  })

  it('verifica la configuración i18n (ca por defecto, solo ca/es, locales y clave de almacenamiento)', () => {
    const config = loadConfigModule()
    assert.equal(config.DEFAULT_LANGUAGE, 'ca')
    assert.deepEqual([...config.SUPPORTED_LANGUAGES], ['ca', 'es'])
    assert.deepEqual(config.LANGUAGE_LOCALES, {
      ca: 'ca-ES',
      es: 'es-ES',
    })
    assert.equal(config.LANGUAGE_STORAGE_KEY, 'voluntacaad:language')
  })

  it('rechaza en TypeScript claves inexistentes y grupos intermedios (sin any)', () => {
    const probePath = join(process.cwd(), 'frontend', 'src', 'i18n', '__type_probe__.ts')
    const probeSource = `
      import type { TranslationKey } from './types'
      export const validKey: TranslationKey = 'navigation.home'
      export const invalidMissing: TranslationKey = 'navigation.nonExistent'
      export const invalidGroup: TranslationKey = 'navigation'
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

    const program = ts.createProgram([TYPES_PATH, probePath], configResult.options, customHost)
    const diagnostics = ts.getPreEmitDiagnostics(program)
    const probeErrors = diagnostics.filter((d) => d.file?.fileName === probePath)

    assert.equal(probeErrors.length, 2)
    assert.match(ts.flattenDiagnosticMessageText(probeErrors[0].messageText, '\n'), /nonExistent/)
    assert.match(ts.flattenDiagnosticMessageText(probeErrors[1].messageText, '\n'), /navigation/)
  })

  it('detecta errores en diccionarios inválidos (pruebas negativas)', () => {
    assert.throws(
      () => validateDictionaryPair('{"a":{"b":"Hola"}}', '{"a":{}}'),
      /Claves ausentes/,
    )
    assert.throws(
      () => validateDictionaryPair('{"a":{"b":"Hola"}}', '{"a":{"b":"Hola","c":"Extra"}}'),
      /Claves adicionales/,
    )
    assert.throws(
      () => validateDictionaryPair('{"a":"Hola"}', '{"a":"   "}'),
      /Traducción vacía/,
    )
    assert.throws(
      () => validateDictionaryPair('{"a":"Hola {{name}}"}', '{"a":"Hola {{user}}"}'),
      /Variables inconsistentes/,
    )
    assert.throws(
      () => validateDictionaryPair('{"a":"Hola {name}"}', '{"a":"Hola {name}"}'),
      /Marcador de variable malformado/,
    )
    assert.throws(
      () => validateDictionaryPair('{"a":"Uno","a":"Dos"}', '{"a":"Uno"}'),
      /Claves duplicadas/,
    )
  })
})
