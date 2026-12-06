import { NavLink } from 'react-router-dom'
import { PUBLIC_MAIN_NAV_ITEMS, type PublicNavItem } from '../../../app/routePaths'
import { useTranslation } from '../../../i18n'
import styles from './PublicNavigation.module.css'

export interface PublicNavigationProps {
  items?: PublicNavItem[]
  ariaLabel?: string
  className?: string
}

export function PublicNavigation({
  items = PUBLIC_MAIN_NAV_ITEMS,
  ariaLabel,
  className,
}: PublicNavigationProps) {
  const { t } = useTranslation()
  const resolvedAriaLabel = ariaLabel ?? t('accessibility.mainNavigation')

  return (
    <nav aria-label={resolvedAriaLabel} className={className}>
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
              {t(item.labelKey)}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
