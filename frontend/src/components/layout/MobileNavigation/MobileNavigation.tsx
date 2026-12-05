import { Link, NavLink, useMatch } from 'react-router-dom'
import {
  PRIVATE_AREA_LINK,
  PUBLIC_MAIN_NAV_ITEMS,
  type PublicNavItem,
} from '../../../app/routePaths'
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
  ariaLabel = 'Navegació principal mòbil',
  privateAreaLink = PRIVATE_AREA_LINK,
  onClose,
}: MobileNavigationProps) {
  const isPrivateAreaActive = Boolean(useMatch(privateAreaLink.to))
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
          <nav aria-label={ariaLabel}>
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
                    {item.label}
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
              {privateAreaLink.label}
            </Link>
          </div>
        </Container>
      ) : null}
    </div>
  )
}
