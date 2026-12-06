import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PageSection } from '../../layout/PageSection/PageSection'
import buttonStyles from '../../ui/Button/Button.module.css'
import { ArrowRightIcon } from '../icons/PublicIcons'
import styles from './PublicCtaBand.module.css'

export type PublicCtaBandTone = 'sage' | 'raspberry'
export type PublicCtaBandLayout = 'horizontal' | 'centered'

export interface PublicCtaBandProps {
  id: string
  eyebrow?: string
  title: string
  description: string
  ctaLabel: string
  ctaTo: string
  icon?: ReactNode
  ctaIconLeft?: ReactNode
  tone?: PublicCtaBandTone
  layout?: PublicCtaBandLayout
  headingLevel?: 2 | 3
  contained?: boolean
  className?: string
}

const TONE_CLASS: Record<PublicCtaBandTone, string> = {
  sage: styles.toneSage,
  raspberry: styles.toneRaspberry,
}

const TONE_BUTTON_CLASS: Record<PublicCtaBandTone, string> = {
  sage: buttonStyles.accentSage,
  raspberry: buttonStyles.accentInverse,
}

/**
 * Banda institucional / CTA reutilizable para páginas públicas (DEC-FE-007).
 * Admite tono `sage` (banda CAAD, horizontal) y `raspberry` (CTA de contacto, centrada),
 * con fondo completo sobre PageSection o modo `contained` para el catálogo DEV.
 */
export function PublicCtaBand({
  id,
  eyebrow,
  title,
  description,
  ctaLabel,
  ctaTo,
  icon,
  ctaIconLeft,
  tone = 'sage',
  layout = 'horizontal',
  headingLevel = 2,
  contained = false,
  className,
}: PublicCtaBandProps) {
  const HeadingTag = headingLevel === 2 ? 'h2' : 'h3'
  const layoutClass = layout === 'centered' ? styles.layoutCentered : styles.layout
  const ctaClasses = [
    buttonStyles.button,
    TONE_BUTTON_CLASS[tone],
    buttonStyles.md,
    styles.ctaLink,
  ].join(' ')

  const innerContent = (
    <div className={layoutClass}>
      {icon ? (
        <span className={styles.iconBox} aria-hidden="true">
          {icon}
        </span>
      ) : null}

      <div className={styles.content}>
        {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
        <HeadingTag id={id} className={styles.title}>
          {title}
        </HeadingTag>
        <p className={styles.description}>{description}</p>
      </div>

      <div className={styles.action}>
        <Link to={ctaTo} className={ctaClasses}>
          {ctaIconLeft ? <span className={styles.ctaIcon}>{ctaIconLeft}</span> : null}
          <span>{ctaLabel}</span>
          <ArrowRightIcon width={18} height={18} className={styles.ctaIcon} />
        </Link>
      </div>
    </div>
  )

  if (contained) {
    const wrapperClasses = [styles.band, TONE_CLASS[tone], styles.contained, className]
      .filter(Boolean)
      .join(' ')

    return (
      <div className={wrapperClasses} role="region" aria-labelledby={id}>
        {innerContent}
      </div>
    )
  }

  const sectionClasses = [styles.band, TONE_CLASS[tone], className].filter(Boolean).join(' ')

  return (
    <PageSection
      background="default"
      spacing="normal"
      aria-labelledby={id}
      className={sectionClasses}
    >
      {innerContent}
    </PageSection>
  )
}
