import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PageSection } from '../../layout/PageSection/PageSection'
import buttonStyles from '../../ui/Button/Button.module.css'
import { ArrowRightIcon, ExternalLinkIcon } from '../icons/PublicIcons'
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
  ctaExternal?: boolean
  secondaryLinkLabel?: string
  secondaryLinkTo?: string
  secondaryLinkExternal?: boolean
  secondaryLinkIcon?: ReactNode
  icon?: ReactNode
  plainIcon?: boolean
  ctaIconLeft?: ReactNode
  tone?: PublicCtaBandTone
  layout?: PublicCtaBandLayout
  compact?: boolean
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
 * Admite tono `sage` (banda CAAD, horizontal) y `raspberry` (CTA de contacto/conversión, centrada),
 * con fondo completo sobre PageSection o modo `contained` para el catálogo DEV.
 */
export function PublicCtaBand({
  id,
  eyebrow,
  title,
  description,
  ctaLabel,
  ctaTo,
  ctaExternal = false,
  secondaryLinkLabel,
  secondaryLinkTo,
  secondaryLinkExternal = false,
  secondaryLinkIcon,
  icon,
  plainIcon = false,
  ctaIconLeft,
  tone = 'sage',
  layout = 'horizontal',
  compact = false,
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

  const hasSecondaryLink = Boolean(secondaryLinkLabel && secondaryLinkTo)
  const actionClass = [
    styles.action,
    hasSecondaryLink ? styles.actionStacked : '',
  ]
    .filter(Boolean)
    .join(' ')

  const innerContent = (
    <div className={layoutClass}>
      {icon ? (
        <span
          className={plainIcon ? styles.plainIcon : styles.iconBox}
          aria-hidden="true"
        >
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

      <div className={actionClass}>
        {ctaExternal ? (
          <a
            href={ctaTo}
            target="_blank"
            rel="noopener noreferrer"
            className={ctaClasses}
          >
            {ctaIconLeft ? <span className={styles.ctaIcon}>{ctaIconLeft}</span> : null}
            <span>{ctaLabel}</span>
            <ExternalLinkIcon width={18} height={18} className={styles.ctaIcon} />
          </a>
        ) : (
          <Link to={ctaTo} className={ctaClasses}>
            {ctaIconLeft ? <span className={styles.ctaIcon}>{ctaIconLeft}</span> : null}
            <span>{ctaLabel}</span>
            <ArrowRightIcon width={18} height={18} className={styles.ctaIcon} />
          </Link>
        )}

        {secondaryLinkLabel && secondaryLinkTo ? (
          secondaryLinkExternal ? (
            <a
              href={secondaryLinkTo}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.secondaryLink}
            >
              {secondaryLinkIcon ? (
                <span className={styles.ctaIcon} aria-hidden="true">
                  {secondaryLinkIcon}
                </span>
              ) : null}
              <span>{secondaryLinkLabel}</span>
            </a>
          ) : (
            <Link to={secondaryLinkTo} className={styles.secondaryLink}>
              {secondaryLinkIcon ? (
                <span className={styles.ctaIcon} aria-hidden="true">
                  {secondaryLinkIcon}
                </span>
              ) : null}
              <span>{secondaryLinkLabel}</span>
            </Link>
          )
        ) : null}
      </div>
    </div>
  )

  const compactClass = compact ? styles.bandCompact : ''

  if (contained) {
    const wrapperClasses = [
      styles.band,
      TONE_CLASS[tone],
      styles.contained,
      compactClass,
      className,
    ]
      .filter(Boolean)
      .join(' ')

    return (
      <div className={wrapperClasses} role="region" aria-labelledby={id}>
        {innerContent}
      </div>
    )
  }

  const sectionClasses = [styles.band, TONE_CLASS[tone], compactClass, className]
    .filter(Boolean)
    .join(' ')

  return (
    <PageSection
      background="default"
      spacing={compact ? 'compact' : 'normal'}
      aria-labelledby={id}
      className={sectionClasses}
    >
      {innerContent}
    </PageSection>
  )
}
