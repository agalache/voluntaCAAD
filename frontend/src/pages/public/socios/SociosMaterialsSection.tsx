import { Link } from 'react-router-dom'
import { PageSection } from '../../../components/layout'
import {
  ArrowRightIcon,
  BlanketIcon,
  BoxIcon,
  ExternalLinkIcon,
  FoodBowlIcon,
  MapPinIcon,
  ToyBallIcon,
} from '../../../components/public'
import { SectionHeading } from '../../../components/ui'
import { useTranslation } from '../../../i18n'
import { SOCIOS_PAGE_CONFIG } from './sociosConfig'
import styles from './SociosMaterialsSection.module.css'

const MATERIAL_CATEGORIES = [
  {
    id: 'blankets',
    labelKey: 'pages.membership.materials.categories.blankets',
    icon: BlanketIcon,
  },
  {
    id: 'food',
    labelKey: 'pages.membership.materials.categories.food',
    icon: FoodBowlIcon,
  },
  {
    id: 'toys',
    labelKey: 'pages.membership.materials.categories.toys',
    icon: ToyBallIcon,
  },
  {
    id: 'other',
    labelKey: 'pages.membership.materials.categories.other',
    icon: BoxIcon,
  },
] as const

export function SociosMaterialsSection() {
  const { t } = useTranslation()

  return (
    <PageSection
      background="surface"
      spacing="compact"
      aria-labelledby="socios-materials-title"
    >
      <div className={styles.sectionContent}>
        <div className={styles.materialsBlock}>
          <SectionHeading
            id="socios-materials-title"
            level={2}
            align="center"
            title={t('pages.membership.materials.title')}
            description={t('pages.membership.materials.description')}
            className={styles.sectionHeading}
          />

          <ul className={styles.categoriesGrid}>
            {MATERIAL_CATEGORIES.map((category) => {
              const Icon = category.icon
              return (
                <li key={category.id} className={styles.categoryItem}>
                  <span className={styles.categoryIconCircle} aria-hidden="true">
                    <Icon width={24} height={24} />
                  </span>
                  <p className={styles.categoryLabel}>{t(category.labelKey)}</p>
                </li>
              )
            })}
          </ul>

          <div className={styles.consultWrap}>
            <Link to="/contacte" className={styles.consultLink}>
              <span>{t('pages.membership.materials.consultCta')}</span>
              <ArrowRightIcon width={16} height={16} />
            </Link>
          </div>
        </div>

        <div className={styles.dropoffContainer}>
          <h3 className={styles.dropoffHeading}>
            {t('pages.membership.materials.dropoffTitle')}
          </h3>

          <div className={styles.dropoffGrid}>
            {SOCIOS_PAGE_CONFIG.dropoffPoints.map((point) => (
              <article key={point.id} className={styles.dropoffCard}>
                <div className={styles.dropoffHeader}>
                  <span className={styles.pinIcon} aria-hidden="true">
                    <MapPinIcon width={24} height={24} />
                  </span>

                  <div className={styles.dropoffText}>
                    <h4 className={styles.dropoffName}>{t(point.nameKey)}</h4>
                    {point.locationKey ? (
                      <p className={styles.dropoffLocation}>{t(point.locationKey)}</p>
                    ) : null}
                  </div>
                </div>

                <a
                  href={point.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.directionsLink}
                >
                  <span>{t('pages.membership.materials.directionsCta')}</span>
                  <ExternalLinkIcon width={15} height={15} />
                </a>
              </article>
            ))}
          </div>
        </div>
      </div>
    </PageSection>
  )
}
