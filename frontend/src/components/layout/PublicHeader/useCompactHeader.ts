import { useEffect, useState } from 'react'

/**
 * Umbrales asimétricos de compactación (HEADER-001 adaptativo):
 * - Entra en estado compacto al superar 96 px de desplazamiento vertical.
 * - Vuelve a estado normal solo al descender a 24 px o menos.
 * La banda muerta de 72 px supera la reducción máxima de altura de la cabecera (~68 px),
 * evitando oscilaciones o parpadeos cerca del umbral.
 */
export const COMPACT_ENTER_SCROLL_Y = 96
export const COMPACT_EXIT_SCROLL_Y = 24
export const COMPACT_MIN_SCROLLABLE_RANGE = 180

export interface ResolveCompactStateOptions {
  enterThreshold?: number
  exitThreshold?: number
  minScrollableRange?: number
  maxScrollY?: number
}

/**
 * Función pura de transición de estado con histéresis.
 * En páginas cortas (donde compactar la cabecera podría eliminar el scroll disponible),
 * evita activar el estado compacto salvo que ya estuviera activo.
 */
export function resolveCompactHeaderState(
  isCurrentlyCompact: boolean,
  scrollY: number,
  options: ResolveCompactStateOptions = {},
): boolean {
  const {
    enterThreshold = COMPACT_ENTER_SCROLL_Y,
    exitThreshold = COMPACT_EXIT_SCROLL_Y,
    minScrollableRange = COMPACT_MIN_SCROLLABLE_RANGE,
    maxScrollY,
  } = options

  const safeScrollY = Number.isFinite(scrollY) ? Math.max(0, scrollY) : 0

  if (isCurrentlyCompact) {
    return safeScrollY > exitThreshold
  }

  if (typeof maxScrollY === 'number' && maxScrollY < minScrollableRange) {
    return false
  }

  return safeScrollY >= enterThreshold
}

function readWindowMetrics(): { scrollY: number; maxScrollY: number } {
  const docEl = document.documentElement
  const scrollY = window.scrollY || docEl.scrollTop || 0
  const maxScrollY = Math.max(0, docEl.scrollHeight - window.innerHeight)
  return { scrollY, maxScrollY }
}

/**
 * Hook ligero de compactación adaptativa de la cabecera pública.
 * Usa listener de scroll pasivo agrupado por requestAnimationFrame y solo
 * actualiza el estado React cuando cambia efectivamente entre normal y compacto.
 */
export function useCompactHeader(): boolean {
  const [isCompact, setIsCompact] = useState<boolean>(() => {
    if (typeof window === 'undefined') {
      return false
    }
    const { scrollY, maxScrollY } = readWindowMetrics()
    return resolveCompactHeaderState(false, scrollY, { maxScrollY })
  })

  useEffect(() => {
    if (typeof window === 'undefined') {
      return
    }

    let frameId: number | null = null

    const evaluate = () => {
      frameId = null
      const { scrollY, maxScrollY } = readWindowMetrics()
      setIsCompact((prev) => resolveCompactHeaderState(prev, scrollY, { maxScrollY }))
    }

    const scheduleEvaluate = () => {
      if (frameId === null) {
        frameId = window.requestAnimationFrame(evaluate)
      }
    }

    evaluate()

    window.addEventListener('scroll', scheduleEvaluate, { passive: true })
    window.addEventListener('resize', scheduleEvaluate, { passive: true })

    return () => {
      window.removeEventListener('scroll', scheduleEvaluate)
      window.removeEventListener('resize', scheduleEvaluate)
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId)
      }
    }
  }, [])

  return isCompact
}
