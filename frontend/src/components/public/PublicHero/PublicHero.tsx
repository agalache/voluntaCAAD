import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PageSection } from '../../layout/PageSection/PageSection'
import { Logo } from '../../ui'
import buttonStyles from '../../ui/Button/Button.module.css'
import {
  ArrowRightIcon,
  ExternalLinkIcon,
  HeartIcon,
  PawIcon,
} from '../icons/PublicIcons'
import styles from './PublicHero.module.css'

export type PublicHeroTone = 'raspberry' | 'amber' | 'sage' | 'blue'

export interface PublicHeroAction {
  label: string
  to: string
  variant?: 'button' | 'link'
  external?: boolean
}

export interface PublicHeroProps {
  tone?: PublicHeroTone
  headingId: string
  eyebrow: string
  eyebrowIcon?: ReactNode
  titleStart: string
  titleAccent: string
  stackTitleAccent?: boolean
  description: string
  primaryAction: PublicHeroAction
  secondaryAction?: PublicHeroAction
  photoSlot?: ReactNode
  renderMedia?: (imageClassName: string, institutionalFallback: ReactNode) => ReactNode
}

export function PublicHero({
  tone = 'raspberry',
  headingId,
  eyebrow,
  eyebrowIcon,
  titleStart,
  titleAccent,
  stackTitleAccent = false,
  description,
  primaryAction,
  secondaryAction,
  photoSlot,
  renderMedia,
}: PublicHeroProps) {
  const institutionalFallback = (
    <div className={styles.institutionalFallback} aria-hidden="true">
      <Logo variant="icon" size="lg" decorative />
    </div>
  )

  const mediaContent =
    photoSlot ??
    (renderMedia ? renderMedia(styles.image, institutionalFallback) : institutionalFallback)

  const bandClasses = [styles.heroBand, styles[tone]].join(' ')
  const eyebrowToneClass =
    tone === 'amber'
      ? styles.eyebrowAmber
      : tone === 'sage'
        ? styles.eyebrowSage
        : tone === 'blue'
          ? styles.eyebrowBlue
          : styles.eyebrowRaspberry

  const eyebrowClasses = [styles.eyebrow, eyebrowToneClass].join(' ')
  const titleAccentToneClass =
    tone === 'sage'
      ? styles.titleAccentSage
      : tone === 'blue'
        ? styles.titleAccentBlue
        : styles.titleAccent
  const titleAccentClasses = [
    titleAccentToneClass,
    stackTitleAccent ? styles.titleAccentStacked : '',
  ]
    .filter(Boolean)
    .join(' ')

  const primaryButtonClass =
    tone === 'sage'
      ? buttonStyles.accentSage
      : tone === 'blue'
        ? styles.primaryBlue
        : buttonStyles.accentPrimary
  const primaryClasses = [
    buttonStyles.button,
    primaryButtonClass,
    buttonStyles.lg,
    styles.actionLink,
  ].join(' ')

  const secondaryButtonBaseClass =
    tone === 'blue' ? styles.secondaryOnBlue : buttonStyles.accentSecondary
  const secondaryToneClass =
    tone === 'amber'
      ? styles.secondaryOnAmber
      : tone === 'blue'
        ? ''
        : styles.secondaryOnRaspberry
  const secondaryButtonClasses = [
    buttonStyles.button,
    secondaryButtonBaseClass,
    buttonStyles.lg,
    styles.actionLink,
    secondaryToneClass,
  ]
    .filter(Boolean)
    .join(' ')

  const secondaryLinkToneClass =
    tone === 'sage'
      ? styles.secondaryTextLinkSage
      : tone === 'blue'
        ? styles.secondaryTextLinkBlue
        : styles.secondaryTextLinkRaspberry

  const decorHeartClasses = [
    styles.decorHeart,
    tone === 'sage'
      ? styles.decorHeartSage
      : tone === 'blue'
        ? styles.decorHeartBlue
        : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={bandClasses}>
      <PageSection
        background="default"
        spacing="normal"
        className={styles.heroSection}
        aria-labelledby={headingId}
      >
        <div className={styles.heroGrid}>
          <div className={styles.content}>
            <p className={eyebrowClasses}>
              {eyebrowIcon ? (
                <span className={styles.eyebrowIcon} aria-hidden="true">
                  {eyebrowIcon}
                </span>
              ) : null}
              <span>{eyebrow}</span>
            </p>

            <h1 id={headingId} className={styles.title}>
              {titleStart} <span className={titleAccentClasses}>{titleAccent}</span>
            </h1>

            <span className={styles.titleRule} aria-hidden="true" />

            <p className={styles.description}>{description}</p>

            <div className={styles.actions}>
              {primaryAction.external ? (
                <a
                  href={primaryAction.to}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={primaryClasses}
                >
                  <span>{primaryAction.label}</span>
                  <ExternalLinkIcon width={18} height={18} />
                </a>
              ) : (
                <Link to={primaryAction.to} className={primaryClasses}>
                  <span>{primaryAction.label}</span>
                  <ArrowRightIcon width={18} height={18} />
                </Link>
              )}

              {secondaryAction ? (
                secondaryAction.variant === 'link' ? (
                  <Link
                    to={secondaryAction.to}
                    className={[styles.secondaryTextLink, secondaryLinkToneClass].join(' ')}
                  >
                    <span>{secondaryAction.label}</span>
                    <ArrowRightIcon
                      width={18}
                      height={18}
                      className={styles.secondaryLinkIcon}
                    />
                  </Link>
                ) : secondaryAction.external ? (
                  <a
                    href={secondaryAction.to}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={secondaryButtonClasses}
                  >
                    <span>{secondaryAction.label}</span>
                    <ExternalLinkIcon width={18} height={18} />
                  </a>
                ) : (
                  <Link to={secondaryAction.to} className={secondaryButtonClasses}>
                    {secondaryAction.label}
                  </Link>
                )
              ) : null}
            </div>
          </div>

          <div className={styles.mediaWrap}>
            <span className={styles.decorPaw} aria-hidden="true">
              <PawIcon width={24} height={24} />
            </span>
            <div className={styles.photoFrame}>
              <div className={styles.mediaFrame}>{mediaContent}</div>
            </div>
            <span className={decorHeartClasses} aria-hidden="true">
              <HeartIcon width={20} height={20} />
            </span>
          </div>
        </div>
      </PageSection>

      <svg
        className={styles.waveTransition}
        viewBox="0 0 1440 48"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M0,18 C360,48 1080,0 1440,30 L1440,48 L0,48 Z"
          fill="currentColor"
        />
      </svg>
    </div>
  )
}
