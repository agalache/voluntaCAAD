import {
  DEFAULT_LANGUAGE,
  LANGUAGE_LOCALES,
  MISSING_DISPLAY_VALUE,
  OPERATIONAL_CURRENCY,
  OPERATIONAL_TIME_ZONE,
} from './config'
import { isValidLanguage } from './translationHelpers'
import type { Language } from './types'

export type DateFormatVariant = 'short' | 'medium' | 'long'
export type DateTimeFormatVariant = 'short' | 'medium' | 'long'
export type WeekdayFormatVariant = 'long' | 'short'

export interface NumberFormatOptions {
  minimumFractionDigits?: number
  maximumFractionDigits?: number
  useGrouping?: boolean
}

export interface PercentageFormatOptions {
  minimumFractionDigits?: number
  maximumFractionDigits?: number
}

const MAX_FORMATTER_CACHE = 48

const dateTimeFormatCache = new Map<string, Intl.DateTimeFormat>()
const numberFormatCache = new Map<string, Intl.NumberFormat>()
const collatorCache = new Map<string, Intl.Collator>()

function getCached<T>(cache: Map<string, T>, key: string, create: () => T): T {
  const existing = cache.get(key)
  if (existing) {
    return existing
  }
  if (cache.size >= MAX_FORMATTER_CACHE) {
    const oldestKey = cache.keys().next().value
    if (oldestKey !== undefined) {
      cache.delete(oldestKey)
    }
  }
  const instance = create()
  cache.set(key, instance)
  return instance
}

function resolveLocale(language: Language): string {
  const safeLanguage = isValidLanguage(language) ? language : DEFAULT_LANGUAGE
  return LANGUAGE_LOCALES[safeLanguage]
}

function getDateTimeFormatter(
  locale: string,
  cacheKey: string,
  options: Intl.DateTimeFormatOptions,
): Intl.DateTimeFormat {
  return getCached(
    dateTimeFormatCache,
    `${locale}:${cacheKey}`,
    () => new Intl.DateTimeFormat(locale, options),
  )
}

function getNumberFormatter(
  locale: string,
  cacheKey: string,
  options: Intl.NumberFormatOptions,
): Intl.NumberFormat {
  return getCached(
    numberFormatCache,
    `${locale}:${cacheKey}`,
    () => new Intl.NumberFormat(locale, options),
  )
}

function getCollator(
  locale: string,
  sensitivity: 'base' | 'variant',
): Intl.Collator {
  return getCached(
    collatorCache,
    `${locale}:${sensitivity}`,
    () => new Intl.Collator(locale, { sensitivity, numeric: true }),
  )
}

interface CivilDateParts {
  year: number
  month: number
  day: number
}

function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0
}

function getDaysInMonth(year: number, month: number): number {
  switch (month) {
    case 2:
      return isLeapYear(year) ? 29 : 28
    case 4:
    case 6:
    case 9:
    case 11:
      return 30
    default:
      return 31
  }
}

function parseCivilDate(value: string | null | undefined): CivilDateParts | null {
  if (typeof value !== 'string') {
    return null
  }
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) {
    return null
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])

  if (year < 1 || month < 1 || month > 12 || day < 1) {
    return null
  }
  if (day > getDaysInMonth(year, month)) {
    return null
  }

  return { year, month, day }
}

function createUtcMiddayDate(parts: CivilDateParts): Date {
  const date = new Date(0)
  date.setUTCFullYear(parts.year, parts.month - 1, parts.day)
  date.setUTCHours(12, 0, 0, 0)
  return date
}

const ISO_TIMESTAMP_WITH_TZ =
  /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,6})?)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/

function parseIsoTimestampWithTz(value: string | null | undefined): Date | null {
  if (typeof value !== 'string') {
    return null
  }
  const match = ISO_TIMESTAMP_WITH_TZ.exec(value)
  if (!match) {
    return null
  }
  if (!parseCivilDate(match[1])) {
    return null
  }

  const hours = Number(match[2])
  const minutes = Number(match[3])
  const seconds = match[4] !== undefined ? Number(match[4]) : 0
  if (hours > 23 || minutes > 59 || seconds > 59) {
    return null
  }

  const date = new Date(value)
  return Number.isFinite(date.getTime()) ? date : null
}

/**
 * Formatea una fecha civil (YYYY-MM-DD) sin desplazamientos por zona horaria del navegador.
 */
export function formatDate(
  value: string | null | undefined,
  language: Language,
  variant: DateFormatVariant = 'short',
): string {
  const parts = parseCivilDate(value)
  if (!parts) {
    return MISSING_DISPLAY_VALUE
  }

  const locale = resolveLocale(language)
  const utcMidday = createUtcMiddayDate(parts)

  const options: Intl.DateTimeFormatOptions =
    variant === 'short'
      ? { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC' }
      : { dateStyle: variant, timeZone: 'UTC' }

  return getDateTimeFormatter(locale, `date:${variant}`, options).format(utcMidday)
}

/**
 * Formatea un instante ISO 8601 con zona horaria explícita en Europe/Madrid.
 */
export function formatDateTime(
  value: string | null | undefined,
  language: Language,
  variant: DateTimeFormatVariant = 'short',
): string {
  const date = parseIsoTimestampWithTz(value)
  if (!date) {
    return MISSING_DISPLAY_VALUE
  }

  const locale = resolveLocale(language)
  const options: Intl.DateTimeFormatOptions = {
    dateStyle: variant,
    timeStyle: 'short',
    timeZone: OPERATIONAL_TIME_ZONE,
  }

  return getDateTimeFormatter(locale, `datetime:${variant}`, options).format(date)
}

/**
 * Formatea una hora local de turno (HH:mm en 24h) sin conversión de zona horaria.
 */
export function formatTime(
  value: string | null | undefined,
  language: Language,
): string {
  if (typeof value !== 'string') {
    return MISSING_DISPLAY_VALUE
  }
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value)
  if (!match) {
    return MISSING_DISPLAY_VALUE
  }

  const hours = Number(match[1])
  const minutes = Number(match[2])
  const locale = resolveLocale(language)
  const utcReference = new Date(Date.UTC(2026, 0, 1, hours, minutes, 0))

  return getDateTimeFormatter(locale, 'time:24h', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  }).format(utcReference)
}

/**
 * Formatea el día de la semana de una fecha civil válida (YYYY-MM-DD) usando Intl.DateTimeFormat.
 */
export function formatWeekday(
  value: string | null | undefined,
  language: Language,
  variant: WeekdayFormatVariant = 'long',
): string {
  const parts = parseCivilDate(value)
  if (!parts) {
    return MISSING_DISPLAY_VALUE
  }

  const locale = resolveLocale(language)
  const utcMidday = createUtcMiddayDate(parts)

  return getDateTimeFormatter(locale, `weekday:${variant}`, {
    weekday: variant,
    timeZone: 'UTC',
  }).format(utcMidday)
}

/**
 * Formatea un valor numérico finito respetando separadores y agrupación del idioma.
 */
export function formatNumber(
  value: number | null | undefined,
  language: Language,
  options: NumberFormatOptions = {},
): string {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return MISSING_DISPLAY_VALUE
  }

  const normalized = Object.is(value, -0) ? 0 : value
  const locale = resolveLocale(language)
  const minFrac = options.minimumFractionDigits
  const maxFrac = options.maximumFractionDigits
  const useGrouping = options.useGrouping ?? true
  const cacheKey = `num:${minFrac ?? ''}:${maxFrac ?? ''}:${useGrouping ? '1' : '0'}`

  return getNumberFormatter(locale, cacheKey, {
    minimumFractionDigits: minFrac,
    maximumFractionDigits: maxFrac,
    useGrouping,
  }).format(normalized)
}

/**
 * Formatea un importe en euros en moneda EUR.
 */
export function formatCurrency(
  euros: number | null | undefined,
  language: Language,
): string {
  if (typeof euros !== 'number' || !Number.isFinite(euros)) {
    return MISSING_DISPLAY_VALUE
  }

  const normalized = Object.is(euros, -0) ? 0 : euros
  const locale = resolveLocale(language)

  return getNumberFormatter(locale, 'currency:EUR', {
    style: 'currency',
    currency: OPERATIONAL_CURRENCY,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(normalized)
}

/**
 * Formatea un importe almacenado en céntimos enteros seguros (p. ej. membership_fees.amount_cents).
 */
export function formatCurrencyFromCents(
  cents: number | null | undefined,
  language: Language,
): string {
  if (typeof cents !== 'number' || !Number.isSafeInteger(cents)) {
    return MISSING_DISPLAY_VALUE
  }

  if (cents === 0) {
    return formatCurrency(0, language)
  }

  const sign = cents < 0 ? '-' : ''
  const absCents = Math.abs(cents)
  const remainingCents = absCents % 100
  const wholeEuros = (absCents - remainingCents) / 100
  const decimalString = `${sign}${wholeEuros}.${String(remainingCents).padStart(2, '0')}`
  const locale = resolveLocale(language)

  return getNumberFormatter(locale, 'currency:EUR', {
    style: 'currency',
    currency: OPERATIONAL_CURRENCY,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(decimalString as unknown as number)
}

/**
 * Formatea una proporción numérica como porcentaje (0.25 -> 25 %).
 */
export function formatPercentage(
  ratio: number | null | undefined,
  language: Language,
  options: PercentageFormatOptions = {},
): string {
  if (typeof ratio !== 'number' || !Number.isFinite(ratio)) {
    return MISSING_DISPLAY_VALUE
  }

  const normalized = Object.is(ratio, -0) ? 0 : ratio
  const locale = resolveLocale(language)
  const minFrac = options.minimumFractionDigits ?? 0
  const maxFrac = options.maximumFractionDigits ?? 1
  const cacheKey = `pct:${minFrac}:${maxFrac}`

  return getNumberFormatter(locale, cacheKey, {
    style: 'percent',
    minimumFractionDigits: minFrac,
    maximumFractionDigits: maxFrac,
  }).format(normalized)
}

/**
 * Compara dos cadenas según las reglas alfabéticas del idioma (sensitivity base + desempate determinista).
 */
export function compareLocalizedStrings(
  a: string,
  b: string,
  language: Language,
): number {
  const locale = resolveLocale(language)
  const primary = getCollator(locale, 'base').compare(a, b)
  if (primary !== 0) {
    return primary
  }
  return getCollator(locale, 'variant').compare(a, b)
}
