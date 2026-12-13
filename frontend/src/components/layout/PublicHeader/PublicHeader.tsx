import { type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation, useMatch } from 'react-router-dom'
import { PRIVATE_AREA_LINK, type PublicNavItem } from '../../../app/routePaths'
import { useTranslation } from '../../../i18n'
import { UserIcon } from '../../public/icons/PublicIcons'
import { LanguageSelector, Logo } from '../../ui'
import buttonStyles from '../../ui/Button/Button.module.css'
import { Container } from '../Container/Container'
import { MobileNavigation } from '../MobileNavigation/MobileNavigation'
import { PublicNavigation } from '../PublicNavigation/PublicNavigation'
import styles from './PublicHeader.module.css'
import { useCompactHeader } from './useCompactHeader'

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
  const isCompact = useCompactHeader()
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
  const chromeRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const mobilePanelId = useId()

  const isPrivateAreaActive = Boolean(useMatch(privateAreaLink.to))
  const headerClasses = [styles.header, isCompact ? styles.compact : ''].filter(Boolean).join(' ')
  const privateLinkClasses = [
    buttonStyles.button,
    buttonStyles.accentPrimary,
    buttonStyles.sm,
    styles.privateLink,
    isPrivateAreaActive ? styles.privateLinkActive : '',
  ]
    .filter(Boolean)
    .join(' ')

  useEffect(() => {
    const headerEl = headerRef.current
    const chromeEl = chromeRef.current
    if (!headerEl || !chromeEl || typeof window === 'undefined') {
      return
    }

    const rootStyle = document.documentElement.style
    const syncHeaderOffset = () => {
      const computed = window.getComputedStyle(headerEl)
      const borderTop = parseFloat(computed.borderTopWidth) || 0
      const borderBottom = parseFloat(computed.borderBottomWidth) || 0
      const chromeHeight = chromeEl.getBoundingClientRect().height
      const total = Math.ceil(borderTop + chromeHeight + borderBottom)
      if (total > 0) {
        rootStyle.setProperty('--public-header-offset', `${total}px`)
      }
    }

    syncHeaderOffset()

    if (typeof ResizeObserver === 'undefined') {
      return () => {
        rootStyle.removeProperty('--public-header-offset')
      }
    }

    const observer = new ResizeObserver(syncHeaderOffset)
    observer.observe(chromeEl)

    return () => {
      observer.disconnect()
      rootStyle.removeProperty('--public-header-offset')
    }
  }, [isCompact])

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
    const handleViewportChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setIsMobileMenuOpen(false)
      }
    }

    mediaQuery.addEventListener('change', handleViewportChange)
    return () => {
      mediaQuery.removeEventListener('change', handleViewportChange)
    }
  }, [])

  const resolvedLanguageControl = languageSlot ?? <LanguageSelector />

  return (
    <header
      ref={headerRef}
      className={headerClasses}
      data-compact={isCompact ? 'true' : 'false'}
    >
      <div ref={chromeRef} className={styles.chrome}>
        <div className={styles.topLevel}>
          <Container variant="public" className={styles.topInner}>
            <Link
              to="/"
              className={styles.brandLink}
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <Logo variant="compact" size="md" decorative className={styles.brandLogo} />
              <span className={styles.brandText}>
                <span className={styles.brandName}>
                  {brandName === 'VoluntaCAAD' ? (
                    <>
                      Volunta<span className={styles.brandAccent}>CAAD</span>
                    </>
                  ) : (
                    brandName
                  )}
                </span>
                <span className={styles.brandSubtitle}>{resolvedBrandSubtitle}</span>
              </span>
            </Link>

            <div className={styles.actions}>
              <div className={styles.languageSlot}>{resolvedLanguageControl}</div>

              <Link
                to={privateAreaLink.to}
                aria-current={isPrivateAreaActive ? 'page' : undefined}
                className={privateLinkClasses}
              >
                <UserIcon width={16} height={16} />
                <span>{t(privateAreaLink.labelKey)}</span>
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
          <Container variant="public" className={styles.navInner}>
            <PublicNavigation
              items={navItems}
              ariaLabel={navLabel}
              compact={isCompact}
              className={styles.navBar}
            />
          </Container>
        </div>
      </div>

      <MobileNavigation
        id={mobilePanelId}
        isOpen={isMobileMenuOpen}
        items={navItems}
        ariaLabel={mobileNavLabel}
        privateAreaLink={privateAreaLink}
        languageSlot={isCompact ? resolvedLanguageControl : undefined}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </header>
  )
}
