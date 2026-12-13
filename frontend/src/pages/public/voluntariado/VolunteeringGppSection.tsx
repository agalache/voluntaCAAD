import { lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { PageSection } from '../../../components/layout'
import { ArrowRightIcon, HeartIcon } from '../../../components/public'
import { Logo } from '../../../components/ui'
import { useTranslation } from '../../../i18n'
import { VOLUNTARIADO_PAGE_CONFIG } from './voluntariadoConfig'
import styles from './VolunteeringGppSection.module.css'

const VolunteeringGppPhotoLazy = lazy(() => import('./VolunteeringGppPhoto'))

export function VolunteeringGppSection() {
  const { t } = useTranslation()
  const imageAlt = t('pages.volunteering.gpp.imageAlt')

  const institutionalFallback = (
    <div className={styles.institutionalFallback} aria-hidden="true">
      <Logo variant="icon" size="lg" decorative />
    </div>
  )

  return (
    <PageSection
      id="gpp"
      background="default"
      spacing="compact"
      className={styles.section}
      aria-labelledby="voluntariado-gpp-title"
    >
      <div className={styles.columns}>
        <div className={styles.textColumn}>
          <p className={styles.eyebrow}>
            <HeartIcon width={16} height={16} className={styles.eyebrowIcon} />
            <span>{t('pages.volunteering.gpp.eyebrow')}</span>
          </p>

          <h2 id="voluntariado-gpp-title" className={styles.title}>
            {t('pages.volunteering.gpp.title')}
          </h2>

          <div className={styles.paragraphs}>
            <p className={styles.paragraph}>{t('pages.volunteering.gpp.lead')}</p>
            <p className={styles.paragraph}>{t('pages.volunteering.gpp.requirements')}</p>
            <p className={styles.paragraph}>{t('pages.volunteering.gpp.support')}</p>
          </div>

          <Link to={VOLUNTARIADO_PAGE_CONFIG.gppInfoPath} className={styles.ctaLink}>
            <span>{t('pages.volunteering.gpp.cta')}</span>
            <ArrowRightIcon width={18} height={18} className={styles.ctaIcon} />
          </Link>
        </div>

        <div className={styles.mediaColumn}>
          <div className={styles.photoFrame}>
            <div className={styles.mediaFrame}>
              <Suspense fallback={institutionalFallback}>
                <VolunteeringGppPhotoLazy
                  alt={imageAlt}
                  className={styles.image}
                  fallback={institutionalFallback}
                />
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </PageSection>
  )
}
