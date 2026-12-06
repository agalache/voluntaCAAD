import {
  DEFAULT_LANGUAGE,
  translate,
  type TranslationFunction,
} from '../i18n'
import {
  DEV_ROUTE_TITLES,
  PUBLIC_NAV_ITEMS,
} from './routePaths'

/**
 * Resuelve el título de pestaña para una ruta dada, estado de herramientas DEV e idioma activo.
 */
export function resolvePageTitle(
  pathname: string,
  devToolsEnabled: boolean,
  translateFn: TranslationFunction = (key, params) =>
    translate(DEFAULT_LANGUAGE, key, params),
): string {
  const normalized = pathname.length > 1 && pathname.endsWith('/')
    ? pathname.slice(0, -1)
    : pathname

  if (devToolsEnabled && normalized in DEV_ROUTE_TITLES) {
    return DEV_ROUTE_TITLES[normalized]
  }

  if (normalized === '/') {
    return translateFn('metadata.siteTitle')
  }

  const navMatch = PUBLIC_NAV_ITEMS.find((item) => item.to === normalized)
  if (navMatch) {
    return translateFn('metadata.pageTitlePattern', {
      page: translateFn(navMatch.labelKey),
    })
  }

  return translateFn('metadata.notFound')
}

/**
 * Almacén acotado en memoria (sin localStorage) para posiciones de scroll por clave de historial.
 */
export class ScrollPositionStore {
  private readonly maxEntries: number
  private readonly positions = new Map<string, number>()

  constructor(maxEntries = 50) {
    this.maxEntries = maxEntries
  }

  set(key: string, scrollY: number): void {
    if (this.positions.has(key)) {
      this.positions.delete(key)
    } else if (this.positions.size >= this.maxEntries) {
      const oldestKey = this.positions.keys().next().value
      if (oldestKey !== undefined) {
        this.positions.delete(oldestKey)
      }
    }
    this.positions.set(key, scrollY)
  }

  get(key: string): number | undefined {
    return this.positions.get(key)
  }

  get size(): number {
    return this.positions.size
  }
}

export function decodeHashId(hash: string): string | null {
  if (!hash || !hash.startsWith('#') || hash.length <= 1) {
    return null
  }
  try {
    return decodeURIComponent(hash.slice(1))
  } catch {
    return hash.slice(1)
  }
}

const SCROLL_CANCEL_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
])

export interface AnchorTarget {
  scrollIntoView: () => void
}

export interface AnchorMutationObserver {
  observe: (target: Node, options: MutationObserverInit) => void
  disconnect: () => void
}

export interface ObserveAnchorScrollOptions {
  maxWaitMs?: number
  rootNode?: Node | null
  getElementById?: (id: string) => AnchorTarget | null
  createObserver?: (onMutation: () => void) => AnchorMutationObserver | null
  scheduleFrame?: (callback: () => void) => number
  cancelFrame?: (id: number) => void
  registerUserCancel?: (cancel: () => void) => () => void
}

/**
 * Desplaza hacia un ancla existente o la observa de forma acotada hasta que se monte
 * (p. ej. tras React.lazy + Suspense), cancelando ante interacción manual o cambio de ruta.
 */
export function observeAnchorScroll(
  targetId: string,
  options: ObserveAnchorScrollOptions = {},
): () => void {
  const maxWaitMs = options.maxWaitMs ?? 5000
  const getElement =
    options.getElementById ?? ((id: string) => document.getElementById(id))
  const scheduleFrame =
    options.scheduleFrame ?? ((cb: () => void) => window.requestAnimationFrame(cb))
  const cancelFrame =
    options.cancelFrame ?? ((id: number) => window.cancelAnimationFrame(id))
  const createObserver =
    options.createObserver ??
    ((onMutation: () => void) =>
      typeof MutationObserver !== 'undefined' ? new MutationObserver(onMutation) : null)

  let isActive = true
  let observer: AnchorMutationObserver | null = null
  let frameId: number | null = null
  let timeoutId: ReturnType<typeof setTimeout> | null = null
  let unregisterUserCancel: (() => void) | null = null

  function cleanup() {
    if (!isActive) {
      return
    }
    isActive = false
    if (frameId !== null) {
      cancelFrame(frameId)
      frameId = null
    }
    if (observer) {
      observer.disconnect()
      observer = null
    }
    if (timeoutId !== null) {
      clearTimeout(timeoutId)
      timeoutId = null
    }
    if (unregisterUserCancel) {
      unregisterUserCancel()
      unregisterUserCancel = null
    }
  }

  function tryScrollToTarget(): boolean {
    if (!isActive) {
      return false
    }
    const target = getElement(targetId)
    if (!target) {
      return false
    }
    cleanup()
    target.scrollIntoView()
    return true
  }

  function defaultRegisterUserCancel(cancel: () => void): () => void {
    if (typeof window === 'undefined') {
      return () => {}
    }
    const handlePointerOrWheel = () => cancel()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (SCROLL_CANCEL_KEYS.has(event.key)) {
        cancel()
      }
    }
    window.addEventListener('wheel', handlePointerOrWheel, { passive: true })
    window.addEventListener('touchstart', handlePointerOrWheel, { passive: true })
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('wheel', handlePointerOrWheel)
      window.removeEventListener('touchstart', handlePointerOrWheel)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }

  frameId = scheduleFrame(() => {
    frameId = null
    if (tryScrollToTarget() || !isActive) {
      return
    }

    const rootNode =
      options.rootNode ??
      (typeof document !== 'undefined'
        ? (document.getElementById('root') ?? document.body)
        : null)

    if (!rootNode) {
      cleanup()
      return
    }

    observer = createObserver(() => {
      tryScrollToTarget()
    })

    if (!observer) {
      cleanup()
      return
    }

    unregisterUserCancel = (options.registerUserCancel ?? defaultRegisterUserCancel)(
      cleanup,
    )
    observer.observe(rootNode, { childList: true, subtree: true })
    timeoutId = setTimeout(cleanup, maxWaitMs)
  })

  return cleanup
}
