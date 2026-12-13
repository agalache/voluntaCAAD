import { useCallback, useEffect, useRef, useState } from 'react'

export type ClipboardCopyState = 'idle' | 'copied' | 'error'

export function useClipboardCopy(resetDelayMs = 4000) {
  const [copyState, setCopyState] = useState<ClipboardCopyState>('idle')
  const resetTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current)
      }
    }
  }, [])

  const copyText = useCallback(
    async (text: string) => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current)
        resetTimerRef.current = null
      }

      try {
        if (!navigator.clipboard?.writeText) {
          throw new Error('Clipboard API unavailable')
        }
        await navigator.clipboard.writeText(text)
        setCopyState('copied')
        resetTimerRef.current = window.setTimeout(() => {
          setCopyState('idle')
          resetTimerRef.current = null
        }, resetDelayMs)
      } catch {
        setCopyState('error')
      }
    },
    [resetDelayMs],
  )

  return { copyState, copyText }
}
