import type { ReactNode } from 'react'
import styles from './Badge.module.css'

export type BadgeVariant = 'success' | 'warning' | 'error' | 'info' | 'neutral' | 'gpp'

export interface BadgeProps {
  variant?: BadgeVariant
  icon?: ReactNode
  className?: string
  children: ReactNode
}

export function Badge({
  variant = 'neutral',
  icon,
  className,
  children,
}: BadgeProps) {
  const classes = [styles.badge, styles[variant], className ?? '']
    .filter(Boolean)
    .join(' ')

  return (
    <span className={classes}>
      {icon ? <span aria-hidden="true">{icon}</span> : null}
      <span>{children}</span>
    </span>
  )
}
