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
  const normalized = resolve(filePath)
  if (moduleCache.has(normalized)) {
    return moduleCache.get(normalized)!
  }

  if (normalized.endsWith('.json')) {
    const parsed = JSON.parse(readFileSync(normalized, 'utf8')) as Record<string, unknown>
    moduleCache.set(normalized, parsed)
    return parsed
  }

  const source = readFileSync(normalized, 'utf8').replace(
    /\bimport\.meta\.env\b/g,
    '({ DEV: false })',
  )
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
    },
    fileName: normalized,
  })

  const mod = { exports: {} as Record<string, unknown> }
  moduleCache.set(normalized, mod.exports)

  const localRequire = (request: string) => {
    if (request.startsWith('.')) {
      return loadModule(resolveLocalModule(dirname(normalized), request))
    }
    return req(request)
  }

  const fn = new Function('exports', 'require', 'module', transpiled.outputText)
  fn(mod.exports, localRequire, mod)
  moduleCache.set(normalized, mod.exports)
  return mod.exports
}

const { readStoredLanguage, writeStoredLanguage, LANGUAGE_STORAGE_KEY } = loadModule(
  join(process.cwd(), 'frontend', 'src', 'i18n', 'index.ts'),
) as {
  readStoredLanguage: () => 'ca' | 'es' | null
  writeStoredLanguage: (language: string) => boolean
  LANGUAGE_STORAGE_KEY: string
}

function withMockWindow<T>(mockWindow: unknown, run: () => T): T {
  const hadWindow = Object.prototype.hasOwnProperty.call(globalThis, 'window')
  const previousWindow = (globalThis as { window?: unknown }).window
  Object.defineProperty(globalThis, 'window', {
    value: mockWindow,
    configurable: true,
    writable: true,
  })
  try {
    return run()
  } finally {
    if (hadWindow) {
      Object.defineProperty(globalThis, 'window', {
        value: previousWindow,
        configurable: true,
        writable: true,
      })
    } else {
      delete (globalThis as { window?: unknown }).window
    }
  }
}

function createMemoryStorage(initial: Record<string, string> = {}) {
  const map = new Map<string, string>(Object.entries(initial))
  let setCalls = 0
  return {
    storage: {
      getItem: (key: string) => map.get(key) ?? null,
      setItem: (key: string, value: string) => {
        setCalls += 1
        map.set(key, value)
      },
    },
    map,
    getSetCalls: () => setCalls,
  }
}

describe('Persistencia defensiva de idioma (storage.ts)', () => {
  it('lee correctamente ca, es y devuelve null ante clave ausente, vacía, inválida o sin window', () => {
    assert.equal(readStoredLanguage(), null)

    const empty = createMemoryStorage({ other: 'keep' })
    withMockWindow({ localStorage: empty.storage }, () => {
      assert.equal(readStoredLanguage(), null)
      assert.equal(empty.map.get('other'), 'keep')
    })

    const ca = createMemoryStorage({ [LANGUAGE_STORAGE_KEY]: 'ca' })
    withMockWindow({ localStorage: ca.storage }, () => {
      assert.equal(readStoredLanguage(), 'ca')
    })

    const es = createMemoryStorage({ [LANGUAGE_STORAGE_KEY]: 'es' })
    withMockWindow({ localStorage: es.storage }, () => {
      assert.equal(readStoredLanguage(), 'es')
    })

    for (const badValue of ['', 'fr', 'CA', '{"language":"es"}']) {
      const invalid = createMemoryStorage({
        [LANGUAGE_STORAGE_KEY]: badValue,
        other: 'keep',
      })
      withMockWindow({ localStorage: invalid.storage }, () => {
        assert.equal(readStoredLanguage(), null)
        assert.equal(invalid.map.get('other'), 'keep')
      })
    }
  })

  it('maneja SecurityError o fallos de getItem sin lanzar excepciones', () => {
    const blockedGetterWindow = {}
    Object.defineProperty(blockedGetterWindow, 'localStorage', {
      get() {
        throw new Error('SecurityError: blocked')
      },
    })

    withMockWindow(blockedGetterWindow, () => {
      assert.equal(readStoredLanguage(), null)
      assert.equal(writeStoredLanguage('es'), false)
    })

    withMockWindow(
      {
        localStorage: {
          getItem: () => {
            throw new Error('Storage disabled')
          },
          setItem: () => {},
        },
      },
      () => {
        assert.equal(readStoredLanguage(), null)
      },
    )
  })

  it('escribe ca y es, rechaza idiomas inválidos, sobrescribe y evita escrituras redundantes', () => {
    assert.equal(writeStoredLanguage('es'), false)

    const mem = createMemoryStorage()
    withMockWindow({ localStorage: mem.storage }, () => {
      assert.equal(writeStoredLanguage('fr'), false)
      assert.equal(mem.getSetCalls(), 0)

      assert.equal(writeStoredLanguage('es'), true)
      assert.equal(mem.map.get(LANGUAGE_STORAGE_KEY), 'es')
      assert.equal(mem.getSetCalls(), 1)

      assert.equal(writeStoredLanguage('es'), true)
      assert.equal(mem.getSetCalls(), 1)

      assert.equal(writeStoredLanguage('ca'), true)
      assert.equal(mem.map.get(LANGUAGE_STORAGE_KEY), 'ca')
      assert.equal(mem.getSetCalls(), 2)
    })
  })

  it('gestiona QuotaExceededError y storage inaccesible al escribir sin lanzar errores', () => {
    withMockWindow(
      {
        localStorage: {
          getItem: () => null,
          setItem: () => {
            const err = new Error('QuotaExceededError')
            err.name = 'QuotaExceededError'
            throw err
          },
        },
      },
      () => {
        assert.equal(writeStoredLanguage('es'), false)
      },
    )

    withMockWindow({ localStorage: undefined }, () => {
      assert.equal(writeStoredLanguage('ca'), false)
    })
  })
})
