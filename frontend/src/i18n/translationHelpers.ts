import { DEFAULT_LANGUAGE } from './config'
import caDictionary from './locales/ca.json'
import esDictionary from './locales/es.json'
import type {
  Dictionary,
  Language,
  TranslationKey,
  TranslationParams,
} from './types'

const DICTIONARIES: Record<Language, Dictionary> = {
  ca: caDictionary,
  es: esDictionary,
}

const warnedMessages = new Set<string>()

function warnOnceInDev(id: string, message: string): void {
  if (!import.meta.env?.DEV || warnedMessages.has(id)) {
    return
  }

  warnedMessages.add(id)
  console.warn(message)
}

export function isValidLanguage(value: unknown): value is Language {
  return value === 'ca' || value === 'es'
}

function resolveNestedKey(dictionary: unknown, key: string): string | null {
  const segments = key.split('.')
  let current: unknown = dictionary

  for (const segment of segments) {
    if (
      typeof current !== 'object' ||
      current === null ||
      !Object.prototype.hasOwnProperty.call(current, segment)
    ) {
      return null
    }
    current = (current as Record<string, unknown>)[segment]
  }

  return typeof current === 'string' ? current : null
}

function interpolateTemplate(
  template: string,
  params: TranslationParams | undefined,
  language: Language,
  key: string,
): string {
  if (!template.includes('{{')) {
    return template
  }

  return template.replace(/\{\{([a-zA-Z0-9_]+)\}\}/g, (match, varName: string) => {
    if (
      !params ||
      !Object.prototype.hasOwnProperty.call(params, varName) ||
      params[varName] === undefined ||
      params[varName] === null
    ) {
      warnOnceInDev(
        `missing-var:${language}:${key}:${varName}`,
        `[i18n] Falta la variable "${varName}" para la clave "${key}" (${language}).`,
      )
      return match
    }

    return String(params[varName])
  })
}

/**
 * Función pura de traducción con resolución segura, interpolación de texto plano y fallback a catalán.
 */
export function translate(
  language: Language,
  key: TranslationKey,
  params?: TranslationParams,
): string {
  const safeLanguage = isValidLanguage(language) ? language : DEFAULT_LANGUAGE
  if (safeLanguage !== language) {
    warnOnceInDev(
      `invalid-lang:${String(language)}`,
      `[i18n] Idioma no válido; se aplica "${DEFAULT_LANGUAGE}" por defecto.`,
    )
  }

  const keyString = String(key)
  let resolved = resolveNestedKey(DICTIONARIES[safeLanguage], keyString)

  if (resolved === null && safeLanguage !== DEFAULT_LANGUAGE) {
    warnOnceInDev(
      `fallback-ca:${safeLanguage}:${keyString}`,
      `[i18n] Clave "${keyString}" no encontrada en "${safeLanguage}"; se utiliza "${DEFAULT_LANGUAGE}".`,
    )
    resolved = resolveNestedKey(DICTIONARIES[DEFAULT_LANGUAGE], keyString)
  }

  if (resolved === null) {
    warnOnceInDev(
      `missing-key:${keyString}`,
      `[i18n] Clave de traducción inexistente: "${keyString}".`,
    )
    return `[${keyString}]`
  }

  return interpolateTemplate(resolved, params, safeLanguage, keyString)
}
