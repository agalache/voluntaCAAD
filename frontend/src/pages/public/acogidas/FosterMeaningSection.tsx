import { PageSection } from '../../../components/layout'
import {
  CalendarIcon,
  CollaborationIcon,
  HomeIcon,
  type PublicIconProps,
} from '../../../components/public'
import { SectionHeading } from '../../../components/ui'
import cardStyles from '../../../components/ui/Card/Card.module.css'
import { type TranslationKey, useTranslation } from '../../../i18n'
import styles from './FosterMeaningSection.module.css'

interface MeaningCardSpec {
  id: 'safeHome' | 'duration' | 'support'
  toneClass: string
  icon: (props: PublicIconProps) => React.JSX.Element
  titleKey: TranslationKey
  descriptionKey: TranslationKey
}

const MEANING_CARDS: readonly MeaningCardSpec[] = [
  {
    id: 'safeHome',
    toneClass: styles.toneRaspberry,
    icon: HomeIcon,
    titleKey: 'pages.foster.meaning.cards.safeHome.title',
    descriptionKey: 'pages.foster.meaning.cards.safeHome.description',
  },
  {
    id: 'duration',
    toneClass: styles.toneAmber,
    icon: CalendarIcon,
    titleKey: 'pages.foster.meaning.cards.duration.title',
    descriptionKey: 'pages.foster.meaning.cards.duration.description',
  },
  {
    id: 'support',
    toneClass: styles.toneSage,
    icon: CollaborationIcon,
    titleKey: 'pages.foster.meaning.cards.support.title',
    descriptionKey: 'pages.foster.meaning.cards.support.description',
  },
]

export function FosterMeaningSection() {
  const { t } = useTranslation()

  return (
    <PageSection
      id="acollida"
      background="surface"
      spacing="compact"
      aria-labelledby="acogidas-meaning-title"
    >
      <div className={styles.sectionContent}>
        <SectionHeading
          id="acogidas-meaning-title"
          level={2}
          align="center"
          title={t('pages.foster.meaning.title')}
          description={t('pages.foster.meaning.subtitle')}
          className={styles.sectionHeading}
        />

        <div className={styles.grid}>
          {MEANING_CARDS.map((card) => {
            const Icon = card.icon
            return (
              <article
                key={card.id}
                className={[
                  cardStyles.card,
                  cardStyles.sm,
                  styles.meaningCard,
                  card.toneClass,
                ].join(' ')}
              >
                <span className={styles.iconBox} aria-hidden="true">
                  <Icon width={24} height={24} />
                </span>
                <h3 className={styles.cardTitle}>{t(card.titleKey)}</h3>
                <p className={styles.cardDescription}>{t(card.descriptionKey)}</p>
              </article>
            )
          })}
        </div>
      </div>
    </PageSection>
  )
}
