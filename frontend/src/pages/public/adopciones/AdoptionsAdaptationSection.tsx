import { PageSection } from '../../../components/layout'
import { HeartIcon } from '../../../components/public'
import { SectionHeading } from '../../../components/ui'
import { type TranslationKey, useTranslation } from '../../../i18n'
import styles from './AdoptionsAdaptationSection.module.css'

interface AdaptationStageSpec {
  id: 'days' | 'weeks' | 'months'
  unitKey: TranslationKey
  descriptionKey: TranslationKey
}

const ADAPTATION_STAGES: readonly AdaptationStageSpec[] = [
  {
    id: 'days',
    unitKey: 'pages.adoptions.adaptation.stages.days.unit',
    descriptionKey: 'pages.adoptions.adaptation.stages.days.description',
  },
  {
    id: 'weeks',
    unitKey: 'pages.adoptions.adaptation.stages.weeks.unit',
    descriptionKey: 'pages.adoptions.adaptation.stages.weeks.description',
  },
  {
    id: 'months',
    unitKey: 'pages.adoptions.adaptation.stages.months.unit',
    descriptionKey: 'pages.adoptions.adaptation.stages.months.description',
  },
]

export function AdoptionsAdaptationSection() {
  const { t } = useTranslation()

  return (
    <PageSection
      background="default"
      spacing="compact"
      className={styles.section}
      aria-labelledby="adopciones-adaptation-title"
    >
      <div className={styles.sectionContent}>
        <SectionHeading
          id="adopciones-adaptation-title"
          level={2}
          align="center"
          title={t('pages.adoptions.adaptation.title')}
          description={t('pages.adoptions.adaptation.subtitle')}
          className={styles.sectionHeading}
        />

        <ul className={styles.stagesGrid}>
          {ADAPTATION_STAGES.map((stage) => (
            <li key={stage.id} className={styles.stageItem}>
              <span className={styles.stageNumber}>3</span>
              <p className={styles.stageUnit}>{t(stage.unitKey)}</p>
              <p className={styles.stageDescription}>{t(stage.descriptionKey)}</p>
            </li>
          ))}
        </ul>

        <div className={styles.noteBlock}>
          <span className={styles.noteIcon} aria-hidden="true">
            <HeartIcon width={24} height={24} />
          </span>
          <div className={styles.noteText}>
            <p className={styles.noteTitle}>
              {t('pages.adoptions.adaptation.note.title')}
            </p>
            <p className={styles.noteDescription}>
              {t('pages.adoptions.adaptation.note.description')}
            </p>
          </div>
        </div>
      </div>
    </PageSection>
  )
}
