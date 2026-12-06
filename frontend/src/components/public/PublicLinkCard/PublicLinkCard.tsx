import { useId, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import cardStyles from '../../ui/Card/Card.module.css'
import { ArrowRightIcon } from '../icons/PublicIcons'
import styles from './PublicLinkCard.module.css'

export type PublicCardAccent = 'raspberry' | 'sage' | 'amber' | 'blue'

export interface PublicLinkCardProps {
  to: string
  title: string
  description: string
  icon: ReactNode
  accent: PublicCardAccent
  className?: string
}

/**
 * Tarjeta de enlace público reutilizable con variantes cromáticas DEC-FE-007.
 * Reutiliza la base estructural de Card como un único enlace semántico accesible.
 */
export function PublicLinkCard({
  to,
  title,
  description,
  icon,
  accent,
  className,
}: PublicLinkCardProps) {
  const titleId = useId()
  const descriptionId = useId()

  const classes = [
    cardStyles.card,
    cardStyles.md,
    styles.linkCard,
    styles[accent],
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <Link
      to={to}
      data-accent={accent}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className={classes}
    >
      <span className={styles.iconBox} aria-hidden="true">
        {icon}
      </span>

      <h3 id={titleId} className={styles.title}>
        {title}
      </h3>

      <p id={descriptionId} className={styles.description}>
        {description}
      </p>

      <span className={styles.footerArrow} aria-hidden="true">
        <ArrowRightIcon className={styles.arrowSvg} />
      </span>
    </Link>
  )
}
