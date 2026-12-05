import type { ReactNode } from 'react'
import styles from './Alert.module.css'

export type AlertVariant = 'info' | 'success' | 'warning' | 'error'
export type AlertLiveMode = 'off' | 'polite' | 'assertive'

export interface AlertProps {
  variant?: AlertVariant
  title?: string
  live?: AlertLiveMode
  role?: 'status' | 'alert' | 'region'
  actions?: ReactNode
  className?: string
  children: ReactNode
}

export function Alert({
  variant = 'info',
  title,
  live = 'off',
  role,
  actions,
  className,
  children,
}: AlertProps) {
  const resolvedRole =
    role ?? (live === 'assertive' ? 'alert' : live === 'polite' ? 'status' : undefined)

  const classes = [styles.alert, styles[variant], className].filter(Boolean).join(' ')

  return (
    <div className={classes} role={resolvedRole}>
      <div className={styles.content}>
        {title ? <p className={styles.title}>{title}</p> : null}
        <div className={styles.message}>{children}</div>
      </div>
      {actions ? <div className={styles.actions}>{actions}</div> : null}
    </div>
  )
}
