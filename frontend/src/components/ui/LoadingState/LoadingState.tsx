import styles from './LoadingState.module.css'

export interface LoadingStateProps {
  label: string
  description?: string
  compact?: boolean
  className?: string
}

export function LoadingState({
  label,
  description,
  compact = false,
  className,
}: LoadingStateProps) {
  const classes = [styles.container, compact ? styles.compact : '', className]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={classes} role="status" aria-live="polite" aria-busy="true">
      <span className={styles.spinner} aria-hidden="true" />
      <p className={styles.label}>{label}</p>
      {description ? <p className={styles.description}>{description}</p> : null}
    </div>
  )
}
