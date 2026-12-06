import type { ReactNode } from 'react'
import { useTranslation } from '../../../i18n'
import styles from './SkipLink.module.css'

export interface SkipLinkProps {
  targetId?: string
  children?: ReactNode
  className?: string
}

export function SkipLink({
  targetId = 'main-content',
  children,
  className,
}: SkipLinkProps) {
  const { t } = useTranslation()
  const classes = [styles.skipLink, className].filter(Boolean).join(' ')

  return (
    <a href={`#${targetId}`} className={classes}>
      {children ?? t('accessibility.skipToMain')}
    </a>
  )
}
