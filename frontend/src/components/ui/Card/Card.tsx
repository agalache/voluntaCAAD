import type { ReactNode } from 'react'
import styles from './Card.module.css'

export type CardVariant = 'default' | 'subtle' | 'outlined' | 'elevated'
export type CardPadding = 'sm' | 'md' | 'lg'
export type CardElement = 'div' | 'section' | 'article'

export interface CardProps {
  variant?: CardVariant
  padding?: CardPadding
  as?: CardElement
  header?: ReactNode
  actions?: ReactNode
  className?: string
  children: ReactNode
}

export function Card({
  variant = 'default',
  padding = 'md',
  as: Component = 'div',
  header,
  actions,
  className,
  children,
}: CardProps) {
  const classes = [styles.card, styles[variant], styles[padding], className ?? '']
    .filter(Boolean)
    .join(' ')

  return (
    <Component className={classes}>
      {header ? <div className={styles.header}>{header}</div> : null}
      <div>{children}</div>
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </Component>
  )
}
