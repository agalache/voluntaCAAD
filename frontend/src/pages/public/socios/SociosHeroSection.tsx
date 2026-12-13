import { lazy, Suspense, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PageSection } from '../../../components/layout'
import {
  ArrowRightIcon,
  CollaborationIcon,
  HeartIcon,
  PawIcon,
} from '../../../components/public'
import { Logo } from '../../../components/ui'
import buttonStyles from '../../../components/ui/Button/Button.module.css'
import { useTranslation } from '../../../i18n'
import styles from './SociosHeroSection.module.css'

const SociosHeroPhotoLazy = lazy(() => import('./SociosHeroPhoto'))

export interface SociosHeroSectionProps {
  photoSlot?: ReactNode
}

export function SociosHeroSection({ photoSlot }: SociosHeroSectionProps) {
  const { t } = useTranslation()
  const imageAlt = t('pages.membership.hero.imageAlt')

  const institutionalFallback = (
    <div className={styles.institutionalFallback} aria-hidden="true">
      <Logo variant="icon" size="lg" decorative />
    </div>
  )

  const mediaContent = photoSlot ?? (
    <Suspense fallback={institutionalFallback}>
      <SociosHeroPhotoLazy
        alt={imageAlt}
        className={styles.image}
        fallback={institutionalFallback}
      />
    </Suspense>
  )

  return (
    <div className={styles.heroBand}>
      <PageSection
        background="default"
        spacing="normal"
        className={styles.heroSection}
        aria-labelledby="socios-hero-title"
      >
        <div className={styles.heroGrid}>
          <div className={styles.content}>
            <p className={styles.eyebrow}>
              <CollaborationIcon width={16} height={16} className={styles.eyebrowIcon} />
              <span>{t('pages.membership.hero.eyebrow')}</span>
            </p>

            <h1 id="socios-hero-title" className={styles.title}>
              {t('pages.membership.hero.titleStart')}{' '}
              <span className={styles.titleAccent}>{t('pages.membership.hero.titleAccent')}</span>
            </h1>

            <span className={styles.titleRule} aria-hidden="true" />

            <p className={styles.description}>{t('pages.membership.hero.description')}</p>

            <div className={styles.actions}>
              <Link
                to="#socis"
                className={[
                  buttonStyles.button,
                  buttonStyles.accentPrimary,
                  buttonStyles.lg,
                  styles.actionLink,
                ].join(' ')}
              >
                <span>{t('pages.membership.hero.joinCta')}</span>
                <ArrowRightIcon width={18} height={18} />
              </Link>
              <Link
                to="#donacions"
                className={[
                  buttonStyles.button,
                  buttonStyles.accentSecondary,
                  buttonStyles.lg,
                  styles.actionLink,
                  styles.secondaryAction,
                ].join(' ')}
              >
                {t('pages.membership.hero.donateCta')}
              </Link>
            </div>
          </div>

          <div className={styles.mediaWrap}>
            <span className={styles.decorPaw} aria-hidden="true">
              <PawIcon width={24} height={24} />
            </span>
            <div className={styles.photoFrame}>
              <div className={styles.mediaFrame}>{mediaContent}</div>
            </div>
            <span className={styles.decorHeart} aria-hidden="true">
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
