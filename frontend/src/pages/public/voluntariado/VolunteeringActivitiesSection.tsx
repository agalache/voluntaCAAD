import { lazy, Suspense } from 'react'
import { PageSection } from '../../../components/layout'
import { Logo, SectionHeading } from '../../../components/ui'
import { type TranslationKey, useTranslation } from '../../../i18n'
import type { VoluntariadoActivityPhotoId } from './voluntariadoPhotoSources'
import styles from './VolunteeringActivitiesSection.module.css'

const VolunteeringActivityPhotoLazy = lazy(() => import('./VolunteeringActivityPhoto'))

interface ActivityCardSpec {
  id: VoluntariadoActivityPhotoId
  toneClass: string
  titleKey: TranslationKey
  descriptionKey: TranslationKey
  imageAltKey: TranslationKey
}

const ACTIVITIES: readonly ActivityCardSpec[] = [
  {
    id: 'paseos',
    toneClass: styles.toneRaspberry,
    titleKey: 'pages.volunteering.activities.items.walks.title',
    descriptionKey: 'pages.volunteering.activities.items.walks.description',
    imageAltKey: 'pages.volunteering.activities.items.walks.imageAlt',
  },
  {
    id: 'gatos',
    toneClass: styles.toneSage,
    titleKey: 'pages.volunteering.activities.items.cats.title',
    descriptionKey: 'pages.volunteering.activities.items.cats.description',
    imageAltKey: 'pages.volunteering.activities.items.cats.imageAlt',
  },
  {
    id: 'ferias',
    toneClass: styles.toneAmber,
    titleKey: 'pages.volunteering.activities.items.fairs.title',
    descriptionKey: 'pages.volunteering.activities.items.fairs.description',
    imageAltKey: 'pages.volunteering.activities.items.fairs.imageAlt',
  },
  {
    id: 'difusion',
    toneClass: styles.toneBlue,
    titleKey: 'pages.volunteering.activities.items.outreach.title',
    descriptionKey: 'pages.volunteering.activities.items.outreach.description',
    imageAltKey: 'pages.volunteering.activities.items.outreach.imageAlt',
  },
]

export function VolunteeringActivitiesSection() {
  const { t } = useTranslation()

  const institutionalFallback = (
    <div className={styles.institutionalFallback} aria-hidden="true">
      <Logo variant="icon" size="lg" decorative />
    </div>
  )

  return (
    <PageSection
      id="activitats"
      background="surface"
      spacing="normal"
      aria-labelledby="voluntariado-activities-title"
    >
      <div className={styles.sectionContent}>
        <SectionHeading
          id="voluntariado-activities-title"
          level={2}
          align="center"
          title={t('pages.volunteering.activities.title')}
          description={t('pages.volunteering.activities.subtitle')}
          className={styles.sectionHeading}
        />

        <div className={styles.grid}>
          {ACTIVITIES.map((activity) => (
            <article
              key={activity.id}
              className={[styles.activityCard, activity.toneClass].join(' ')}
            >
              <div className={styles.mediaFrame}>
                <Suspense fallback={institutionalFallback}>
                  <VolunteeringActivityPhotoLazy
                    activityId={activity.id}
                    alt={t(activity.imageAltKey)}
                    className={styles.image}
                    fallback={institutionalFallback}
                  />
                </Suspense>
              </div>

              <div className={styles.cardBody}>
                <h3 className={styles.cardTitle}>{t(activity.titleKey)}</h3>
                <p className={styles.cardDescription}>{t(activity.descriptionKey)}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </PageSection>
  )
}
