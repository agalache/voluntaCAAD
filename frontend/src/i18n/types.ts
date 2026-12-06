import type caDictionary from './locales/ca.json'
import type esDictionary from './locales/es.json'

export type Language = 'ca' | 'es'

export type Dictionary = typeof caDictionary

type AssertEqual<A, B> = [A] extends [B] ? ([B] extends [A] ? true : never) : never

// Comprobación estática en compilación: es.json debe coincidir exactamente con la estructura de ca.json
export const DICTIONARY_STRUCTURE_PARITY: AssertEqual<Dictionary, typeof esDictionary> = true

type LeafKeys<T> = {
  [K in keyof T & string]: T[K] extends string
    ? K
    : T[K] extends Record<string, unknown>
      ? `${K}.${LeafKeys<T[K]>}`
      : never
}[keyof T & string]

export type TranslationKey = LeafKeys<Dictionary>

export type TranslationParams = Record<string, string | number>

export type TranslationFunction = (
  key: TranslationKey,
  params?: TranslationParams,
) => string
