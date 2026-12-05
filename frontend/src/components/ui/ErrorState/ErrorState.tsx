import type { ReactNode } from 'react'
import { Button } from '../Button/Button'
import styles from './ErrorState.module.css'

export interface ErrorStateProps {
  title: string
  description?: string
  retryLabel?: string
  onRetry?: () => void
  actions?: ReactNode
  className?: string
}

export function ErrorState({
  title,
  description,
  retryLabel,
  onRetry,
  actions,
  className,
}: ErrorStateProps) {
  const classes = [styles.container, className].filter(Boolean).join(' ')

  return (
    <div className={classes} role="alert">
      <h2 className={styles.title}>{title}</h2>
      {description ? <p className={styles.description}>{description}</p> : null}
      {onRetry || actions ? (
        <div className={styles.actions}>
          {onRetry && retryLabel ? (
            <Button variant="secondary" size="sm" onClick={onRetry}>
              {retryLabel}
            </Button>
          ) : null}
          {actions}
        </div>
      ) : null}
    </div>
  )
}
