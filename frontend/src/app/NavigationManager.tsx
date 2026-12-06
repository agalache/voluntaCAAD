import { useEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { useTranslation } from '../i18n'
import {
  decodeHashId,
  observeAnchorScroll,
  resolvePageTitle,
  ScrollPositionStore,
} from './navigationHelpers'

export interface NavigationManagerProps {
  devToolsEnabled: boolean
}

export function NavigationManager({ devToolsEnabled }: NavigationManagerProps) {
  const location = useLocation()
  const navigationType = useNavigationType()
  const { t } = useTranslation()
  const scrollStoreRef = useRef(new ScrollPositionStore(50))
  const currentKeyRef = useRef(location.key)
  const previousPathnameRef = useRef<string | null>(null)

  useEffect(() => {
    currentKeyRef.current = location.key
  }, [location.key])

  useEffect(() => {
    function handleScroll() {
      scrollStoreRef.current.set(currentKeyRef.current, window.scrollY)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  useEffect(() => {
    document.title = resolvePageTitle(location.pathname, devToolsEnabled, t)
  }, [location.pathname, devToolsEnabled, t])

  useEffect(() => {
    const isInitialRender = previousPathnameRef.current === null
    const pathnameChanged = previousPathnameRef.current !== location.pathname
    previousPathnameRef.current = location.pathname

    const targetId = decodeHashId(location.hash)
    if (targetId) {
      return observeAnchorScroll(targetId)
    }

    if (navigationType === 'POP') {
      const savedScrollY = scrollStoreRef.current.get(location.key)
      if (savedScrollY !== undefined) {
        const frame = window.requestAnimationFrame(() => {
          window.scrollTo(0, savedScrollY)
        })
        return () => {
          window.cancelAnimationFrame(frame)
        }
      }
      return
    }

    if (!isInitialRender && pathnameChanged) {
      window.scrollTo(0, 0)
      const mainElement = document.getElementById('main-content')
      if (mainElement) {
        mainElement.focus({ preventScroll: true })
      }
    }
  }, [location.pathname, location.hash, location.key, navigationType])

  return null
}
