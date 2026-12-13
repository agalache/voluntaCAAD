import { PageSection } from '../../../components/layout'
import {
  ClockIcon,
  FamilyIcon,
  type PublicIconProps,
  VeterinaryIcon,
} from '../../../components/public'
import { SectionHeading } from '../../../components/ui'
import cardStyles from '../../../components/ui/Card/Card.module.css'
import { type TranslationKey, useTranslation } from '../../../i18n'
import styles from './AdoptionsResponsibilitySection.module.css'

interface ResponsibilityCardSpec {
  id: 'time' | 'family' | 'health'
  toneClass: string
  icon: (props: PublicIconProps) => React.JSX.Element
  titleKey: TranslationKey
  descriptionKey: TranslationKey
}

const RESPONSIBILITY_CARDS: readonly ResponsibilityCardSpec[] = [
  {
    id: 'time',
    toneClass: styles.toneRaspberry,
    icon: ClockIcon,
    titleKey: 'pages.adoptions.responsibility.cards.time.title',
    descriptionKey: 'pages.adoptions.responsibility.cards.time.description',
  },
  {
    id: 'family',
    toneClass: styles.toneSage,
    icon: FamilyIcon,
    titleKey: 'pages.adoptions.responsibility.cards.family.title',
    descriptionKey: 'pages.adoptions.responsibility.cards.family.description',
  },
  {
    id: 'health',
    toneClass: styles.toneAmber,
    icon: VeterinaryIcon,
    titleKey: 'pages.adoptions.responsibility.cards.health.title',
    descriptionKey: 'pages.adoptions.responsibility.cards.health.description',
  },
]

export function AdoptionsResponsibilitySection() {
  const { t } = useTranslation()

  return (
    <PageSection
      background="surface"
      spacing="compact"
      aria-labelledby="adopciones-responsibility-title"
    >
      <div className={styles.sectionContent}>
        <SectionHeading
          id="adopciones-responsibility-title"
          level={2}
          align="center"
          title={t('pages.adoptions.responsibility.title')}
          className={styles.sectionHeading}
        />

        <div className={styles.grid}>
          {RESPONSIBILITY_CARDS.map((card) => {
            const Icon = card.icon
            return (
              <article
                key={card.id}
                className={[
                  cardStyles.card,
                  cardStyles.sm,
                  styles.responsibilityCard,
                  card.toneClass,
                ].join(' ')}
              >
                <span className={styles.iconCircle} aria-hidden="true">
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
