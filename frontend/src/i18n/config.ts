import type { Language } from './types'

export const DEFAULT_LANGUAGE: Language = 'ca'

export const SUPPORTED_LANGUAGES: readonly Language[] = ['ca', 'es'] as const

export const LANGUAGE_LOCALES: Record<Language, string> = {
  ca: 'ca-ES',
  es: 'es-ES',
}

export const LANGUAGE_STORAGE_KEY = 'voluntacaad:language'

export const OPERATIONAL_TIME_ZONE = 'Europe/Madrid'

export const OPERATIONAL_CURRENCY = 'EUR'

export const MISSING_DISPLAY_VALUE = '—'
