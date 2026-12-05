import type { ReactNode } from 'react'
import styles from './SkipLink.module.css'

export interface SkipLinkProps {
  targetId?: string
  children?: ReactNode
  className?: string
}

export function SkipLink({
  targetId = 'main-content',
  children = 'Saltar al contingut principal',
  className,
}: SkipLinkProps) {
  const classes = [styles.skipLink, className].filter(Boolean).join(' ')

  return (
    <a href={`#${targetId}`} className={classes}>
      {children}
    </a>
  )
}
