import { PageSection } from '../../../components/layout'
import { HomeIcon, VeterinaryIcon } from '../../../components/public'
import { SectionHeading } from '../../../components/ui'
import cardStyles from '../../../components/ui/Card/Card.module.css'
import { useTranslation } from '../../../i18n'
import styles from './SociosImpactSection.module.css'

export function SociosImpactSection() {
  const { t } = useTranslation()

  return (
    <PageSection
      background="surface"
      spacing="compact"
      aria-labelledby="socios-impact-title"
    >
      <div className={styles.sectionContent}>
        <SectionHeading
          id="socios-impact-title"
          level={2}
          align="center"
          title={t('pages.membership.impact.title')}
          description={t('pages.membership.impact.description')}
          className={styles.sectionHeading}
        />

        <div className={styles.grid}>
          <article
            className={[
              cardStyles.card,
              cardStyles.sm,
              styles.impactCard,
              styles.toneRaspberry,
            ].join(' ')}
          >
            <span className={styles.iconBox} aria-hidden="true">
              <VeterinaryIcon width={24} height={24} />
            </span>
            <h3 className={styles.cardTitle}>
              {t('pages.membership.impact.veterinary.title')}
            </h3>
            <p className={styles.cardDescription}>
              {t('pages.membership.impact.veterinary.description')}
            </p>
          </article>

          <article
            className={[
              cardStyles.card,
              cardStyles.sm,
              styles.impactCard,
              styles.toneSage,
            ].join(' ')}
          >
            <span className={styles.iconBox} aria-hidden="true">
              <HomeIcon width={24} height={24} />
            </span>
            <h3 className={styles.cardTitle}>
              {t('pages.membership.impact.boarding.title')}
            </h3>
            <p className={styles.cardDescription}>
              {t('pages.membership.impact.boarding.description')}
            </p>
          </article>
        </div>

        <p className={styles.closing}>{t('pages.membership.impact.closing')}</p>
      </div>
    </PageSection>
  )
}
