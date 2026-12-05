import { NavLink } from 'react-router-dom'
import { PUBLIC_MAIN_NAV_ITEMS, type PublicNavItem } from '../../../app/routePaths'
import styles from './PublicNavigation.module.css'

export interface PublicNavigationProps {
  items?: PublicNavItem[]
  ariaLabel?: string
  className?: string
}

export function PublicNavigation({
  items = PUBLIC_MAIN_NAV_ITEMS,
  ariaLabel = 'Navegació principal',
  className,
}: PublicNavigationProps) {
  return (
    <nav aria-label={ariaLabel} className={className}>
      <ul className={styles.navList}>
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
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
  )
}
