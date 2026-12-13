import { PageSection } from '../../../components/layout'
import { ExternalLinkIcon, MapPinIcon } from '../../../components/public'
import { SectionHeading } from '../../../components/ui'
import cardStyles from '../../../components/ui/Card/Card.module.css'
import { useTranslation } from '../../../i18n'
import { SOCIOS_PAGE_CONFIG } from '../socios/sociosConfig'
import styles from './ContactLocationSection.module.css'

export function ContactLocationSection() {
  const { t } = useTranslation()
  const caadMapsUrl = SOCIOS_PAGE_CONFIG.dropoffPoints[0].mapsUrl

  return (
    <PageSection
      background="default"
      spacing="compact"
      className={styles.section}
      aria-labelledby="contact-location-title"
    >
      <div className={styles.sectionContent}>
        <SectionHeading
          id="contact-location-title"
          level={2}
          align="center"
          title={t('pages.contact.location.title')}
          className={styles.sectionHeading}
        />

        <article
          className={[
            cardStyles.card,
            cardStyles.default,
            cardStyles.sm,
            styles.locationCard,
          ].join(' ')}
        >
          <div className={styles.cardMain}>
            <span className={styles.pinCircle} aria-hidden="true">
              <MapPinIcon width={22} height={22} />
            </span>

            <div className={styles.cardText}>
              <h3 className={styles.cardTitle}>{t('pages.contact.location.centerName')}</h3>
              <p className={styles.cardDescription}>
                {t('pages.contact.location.centerDescription')}
              </p>
            </div>
          </div>

          <a
            href={caadMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.mapsLink}
          >
            <span>{t('pages.contact.location.directionsCta')}</span>
            <ExternalLinkIcon width={16} height={16} />
          </a>
        </article>

        <p className={styles.note}>{t('pages.contact.location.note')}</p>
      </div>
    </PageSection>
  )
}
