import { LANGUAGE_STORAGE_KEY } from './config'
import { isValidLanguage } from './translationHelpers'
import type { Language } from './types'

function getSafeLocalStorage(): Storage | null {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    return window.localStorage ?? null
  } catch {
    return null
  }
}

/**
 * Lee de forma defensiva la preferencia de idioma almacenada en localStorage.
 */
export function readStoredLanguage(): Language | null {
  const storage = getSafeLocalStorage()
  if (!storage) {
    return null
  }

  try {
    const value = storage.getItem(LANGUAGE_STORAGE_KEY)
    return isValidLanguage(value) ? value : null
  } catch {
    return null
  }
}

/**
 * Persiste de forma defensiva la preferencia de idioma sin escrituras redundantes.
 */
export function writeStoredLanguage(language: Language): boolean {
  if (!isValidLanguage(language)) {
    return false
  }

  const storage = getSafeLocalStorage()
  if (!storage) {
    return false
  }

  try {
    if (storage.getItem(LANGUAGE_STORAGE_KEY) === language) {
      return true
    }
    storage.setItem(LANGUAGE_STORAGE_KEY, language)
    return true
  } catch {
    return false
  }
}
