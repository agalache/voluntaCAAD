import { createContext } from 'react'
import type { Language, TranslationFunction } from './types'

export interface I18nContextValue {
  language: Language
  locale: string
  setLanguage: (language: Language) => void
  t: TranslationFunction
}

export const I18nContext = createContext<I18nContextValue | null>(null)
