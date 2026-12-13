import { PageSection } from '../../../components/layout'
import { ExternalLinkIcon } from '../../../components/public'
import { SectionHeading } from '../../../components/ui'
import buttonStyles from '../../../components/ui/Button/Button.module.css'
import { type TranslationKey, useTranslation } from '../../../i18n'
import { ADOPCIONES_PAGE_CONFIG } from './adopcionesConfig'
import styles from './AdoptionsProcessSection.module.css'

interface AdoptionStepSpec {
  number: 1 | 2 | 3
  titleKey: TranslationKey
  descriptionKey: TranslationKey
}

const ADOPTION_STEPS: readonly AdoptionStepSpec[] = [
  {
    number: 1,
    titleKey: 'pages.adoptions.process.steps.form.title',
    descriptionKey: 'pages.adoptions.process.steps.form.description',
  },
  {
    number: 2,
    titleKey: 'pages.adoptions.process.steps.visit.title',
    descriptionKey: 'pages.adoptions.process.steps.visit.description',
  },
  {
    number: 3,
    titleKey: 'pages.adoptions.process.steps.adoption.title',
    descriptionKey: 'pages.adoptions.process.steps.adoption.description',
  },
]

export function AdoptionsProcessSection() {
  const { t } = useTranslation()

  const ctaClasses = [
    buttonStyles.button,
    buttonStyles.accentPrimary,
    buttonStyles.md,
  ].join(' ')

  return (
    <PageSection
      id="proces-adopcio"
      background="default"
      spacing="compact"
      className={styles.section}
      aria-labelledby="adopciones-process-title"
    >
      <div className={styles.sectionContent}>
        <SectionHeading
          id="adopciones-process-title"
          level={2}
          align="center"
          title={t('pages.adoptions.process.title')}
          className={styles.sectionHeading}
        />

        <ol className={styles.stepsGrid}>
          {ADOPTION_STEPS.map((step) => (
            <li key={step.number} className={styles.stepItem}>
              <span className={styles.stepCircle} aria-hidden="true">
                {step.number}
              </span>
              <h3 className={styles.stepTitle}>{t(step.titleKey)}</h3>
              <p className={styles.stepDescription}>{t(step.descriptionKey)}</p>
            </li>
          ))}
        </ol>

        <div className={styles.footerBlock}>
          <p className={styles.requirementsNote}>
            {t('pages.adoptions.process.note')}
          </p>

          <a
            href={ADOPCIONES_PAGE_CONFIG.preAdoptionFormUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={ctaClasses}
          >
            <span>{t('pages.adoptions.process.cta')}</span>
            <ExternalLinkIcon width={18} height={18} />
          </a>
        </div>
      </div>
    </PageSection>
  )
}
