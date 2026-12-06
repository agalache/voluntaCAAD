import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react'
import { DEFAULT_LANGUAGE, LANGUAGE_LOCALES } from './config'
import { I18nContext, type I18nContextValue } from './I18nContext'
import { readStoredLanguage, writeStoredLanguage } from './storage'
import { isValidLanguage, translate } from './translationHelpers'
import type { Language, TranslationKey, TranslationParams } from './types'

export interface I18nProviderProps {
  children: ReactNode
  initialLanguage?: Language
  syncDocumentLang?: boolean
  persistLanguage?: boolean
}

function resolveInitialLanguage(
  initialLanguage: Language | undefined,
  persistLanguage: boolean,
): Language {
  if (initialLanguage !== undefined && isValidLanguage(initialLanguage)) {
    return initialLanguage
  }

  if (persistLanguage) {
    const stored = readStoredLanguage()
    if (stored) {
      return stored
    }
  }

  return DEFAULT_LANGUAGE
}

export function I18nProvider({
  children,
  initialLanguage,
  syncDocumentLang = true,
  persistLanguage = true,
}: I18nProviderProps) {
  const [language, setLanguageState] = useState<Language>(() =>
    resolveInitialLanguage(initialLanguage, persistLanguage),
  )

  useEffect(() => {
    if (syncDocumentLang && typeof document !== 'undefined') {
      document.documentElement.lang = language
    }
  }, [language, syncDocumentLang])

  const setLanguage = useCallback(
    (nextLanguage: Language) => {
      const resolved = isValidLanguage(nextLanguage)
        ? nextLanguage
        : DEFAULT_LANGUAGE
      if (persistLanguage) {
        writeStoredLanguage(resolved)
      }
      setLanguageState((prev) => (prev === resolved ? prev : resolved))
    },
    [persistLanguage],
  )

  const t = useCallback(
    (key: TranslationKey, params?: TranslationParams) =>
      translate(language, key, params),
    [language],
  )

  const value = useMemo<I18nContextValue>(
    () => ({
      language,
      locale: LANGUAGE_LOCALES[language],
      setLanguage,
      t,
    }),
    [language, setLanguage, t],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}
