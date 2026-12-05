import type { ReactNode } from 'react'
import styles from './SectionHeading.module.css'

export type HeadingLevel = 1 | 2 | 3 | 4

export interface SectionHeadingProps {
  title: string
  description?: string
  level?: HeadingLevel
  actions?: ReactNode
  align?: 'start' | 'center'
  id?: string
  className?: string
}

export function SectionHeading({
  title,
  description,
  level = 2,
  actions,
  align = 'start',
  id,
  className,
}: SectionHeadingProps) {
  const HeadingTag = `h${level}` as const
  const classes = [
    styles.headingRow,
    align === 'center' ? styles.center : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes}>
      <div className={styles.textGroup}>
        <HeadingTag id={id} className={styles.title}>
          {title}
        </HeadingTag>
        {description ? <p className={styles.description}>{description}</p> : null}
      </div>
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </div>
  )
}
