import { Link, NavLink, useMatch } from 'react-router-dom'
import {
  PRIVATE_AREA_LINK,
  PUBLIC_MAIN_NAV_ITEMS,
  type PublicNavItem,
} from '../../../app/routePaths'
import { useTranslation } from '../../../i18n'
import { Container } from '../Container/Container'
import styles from './MobileNavigation.module.css'

export interface MobileNavigationProps {
  id: string
  isOpen: boolean
  items?: PublicNavItem[]
  ariaLabel?: string
  privateAreaLink?: PublicNavItem
  onClose: () => void
}

export function MobileNavigation({
  id,
  isOpen,
  items = PUBLIC_MAIN_NAV_ITEMS,
  ariaLabel,
  privateAreaLink = PRIVATE_AREA_LINK,
  onClose,
}: MobileNavigationProps) {
  const { t } = useTranslation()
  const isPrivateAreaActive = Boolean(useMatch(privateAreaLink.to))
  const resolvedAriaLabel = ariaLabel ?? t('accessibility.mobileNavigation')
  const privateLinkClasses = [
    styles.privateLink,
    isPrivateAreaActive ? styles.privateLinkActive : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div id={id} hidden={!isOpen} className={styles.panel}>
      {isOpen ? (
        <Container variant="public" className={styles.inner}>
          <nav aria-label={resolvedAriaLabel}>
            <ul className={styles.navList}>
              {items.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onClose}
                    className={({ isActive }) =>
                      [styles.navLink, isActive ? styles.navLinkActive : '']
                        .filter(Boolean)
                        .join(' ')
                    }
                  >
                    {t(item.labelKey)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.actions}>
            <Link
              to={privateAreaLink.to}
              onClick={onClose}
              aria-current={isPrivateAreaActive ? 'page' : undefined}
              className={privateLinkClasses}
            >
              {t(privateAreaLink.labelKey)}
            </Link>
          </div>
        </Container>
      ) : null}
    </div>
  )
}
