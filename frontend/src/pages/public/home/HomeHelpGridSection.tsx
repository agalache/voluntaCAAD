import { PageSection } from '../../../components/layout'
import { PublicLinkCard } from '../../../components/public'
import { SectionHeading } from '../../../components/ui'
import { useTranslation } from '../../../i18n'
import styles from './HomeHelpGridSection.module.css'
import { HOME_HELP_CARDS } from './homeHelpCards'

/**
 * Sección de cuatro tarjetas temáticas de colaboración debajo del Hero.
 */
export function HomeHelpGridSection() {
  const { t } = useTranslation()

  return (
    <PageSection
      background="surface"
      spacing="normal"
      aria-labelledby="home-help-title"
    >
      <div className={styles.sectionContent}>
        <SectionHeading
          id="home-help-title"
          level={2}
          align="center"
          title={t('pages.home.help.title')}
          description={t('pages.home.help.description')}
          className={styles.sectionHeading}
        />

        <ul className={styles.grid}>
          {HOME_HELP_CARDS.map((card) => {
            const Icon = card.icon
            return (
              <li key={card.id} className={styles.gridItem}>
                <PublicLinkCard
                  to={card.to}
                  title={t(card.titleKey)}
                  description={t(card.descriptionKey)}
                  icon={<Icon width={28} height={28} />}
                  accent={card.accent}
                />
              </li>
            )
          })}
        </ul>
      </div>
    </PageSection>
  )
}
