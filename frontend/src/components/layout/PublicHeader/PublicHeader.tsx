import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation, useMatch } from 'react-router-dom'
import { PRIVATE_AREA_LINK, type PublicNavItem } from '../../../app/routePaths'
import { useTranslation } from '../../../i18n'
import { LanguageSelector, Logo } from '../../ui'
import { Container } from '../Container/Container'
import { MobileNavigation } from '../MobileNavigation/MobileNavigation'
import { PublicNavigation } from '../PublicNavigation/PublicNavigation'
import styles from './PublicHeader.module.css'

export interface PublicHeaderProps {
  brandName?: string
  brandSubtitle?: string
  navItems?: PublicNavItem[]
  navLabel?: string
  mobileNavLabel?: string
  openMenuLabel?: string
  closeMenuLabel?: string
  privateAreaLink?: PublicNavItem
  languageSlot?: ReactNode
}

export function PublicHeader({
  brandName = 'VoluntaCAAD',
  brandSubtitle,
  navItems,
  navLabel,
  mobileNavLabel,
  openMenuLabel,
  closeMenuLabel,
  privateAreaLink = PRIVATE_AREA_LINK,
  languageSlot,
}: PublicHeaderProps) {
  const { t } = useTranslation()
  const resolvedBrandSubtitle = brandSubtitle ?? t('header.brandSubtitle')
  const resolvedOpenMenuLabel = openMenuLabel ?? t('accessibility.openMenu')
  const resolvedCloseMenuLabel = closeMenuLabel ?? t('accessibility.closeMenu')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const location = useLocation()
  const locationKey = `${location.pathname}${location.search}`
  const [prevLocationKey, setPrevLocationKey] = useState(locationKey)

  if (locationKey !== prevLocationKey) {
    setPrevLocationKey(locationKey)
    if (isMobileMenuOpen) {
      setIsMobileMenuOpen(false)
    }
  }

  const headerRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const mobilePanelId = useId()

  const isPrivateAreaActive = Boolean(useMatch(privateAreaLink.to))
  const privateLinkClasses = [
    styles.privateLink,
    isPrivateAreaActive ? styles.privateLinkActive : '',
  ]
    .filter(Boolean)
    .join(' ')

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsMobileMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setIsMobileMenuOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('pointerdown', handlePointerDown)

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('pointerdown', handlePointerDown)
    }
  }, [isMobileMenuOpen])

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }

    const mediaQuery = window.matchMedia('(min-width: 48rem)')
    function handleMediaChange(event: MediaQueryListEvent) {
      if (event.matches) {
        setIsMobileMenuOpen(false)
      }
    }

    mediaQuery.addEventListener('change', handleMediaChange)
    return () => {
      mediaQuery.removeEventListener('change', handleMediaChange)
    }
  }, [])

  return (
    <header ref={headerRef} className={styles.header}>
      <div className={styles.topLevel}>
        <Container variant="public" className={styles.topInner}>
          <Link
            to="/"
            className={styles.brandLink}
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <Logo variant="compact" size="md" decorative />
            <span className={styles.brandText}>
              <span className={styles.brandName}>{brandName}</span>
              <span className={styles.brandSubtitle}>{resolvedBrandSubtitle}</span>
            </span>
          </Link>

          <div className={styles.actions}>
            {languageSlot ?? <LanguageSelector />}

            <Link
              to={privateAreaLink.to}
              aria-current={isPrivateAreaActive ? 'page' : undefined}
              className={privateLinkClasses}
            >
              {t(privateAreaLink.labelKey)}
            </Link>

            <button
              ref={menuButtonRef}
              type="button"
              className={styles.menuButton}
              aria-expanded={isMobileMenuOpen}
              aria-controls={mobilePanelId}
              aria-label={isMobileMenuOpen ? resolvedCloseMenuLabel : resolvedOpenMenuLabel}
              onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            >
              {isMobileMenuOpen ? (
                <svg
                  aria-hidden="true"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="18" y1="6" x2="6" y2="18" />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </svg>
              )}
            </button>
          </div>
        </Container>
      </div>

      <div className={styles.navLevel}>
        <Container variant="public">
          <PublicNavigation items={navItems} ariaLabel={navLabel} />
        </Container>
      </div>

      <MobileNavigation
        id={mobilePanelId}
        isOpen={isMobileMenuOpen}
        items={navItems}
        ariaLabel={mobileNavLabel}
        privateAreaLink={privateAreaLink}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </header>
  )
}
