import { PageSection } from '../../../components/layout'
import { ExternalLinkIcon } from '../../../components/public'
import { SectionHeading } from '../../../components/ui'
import buttonStyles from '../../../components/ui/Button/Button.module.css'
import { type TranslationKey, useTranslation } from '../../../i18n'
import { ACOGIDAS_PAGE_CONFIG } from './acogidasConfig'
import styles from './FosterProcessSection.module.css'

interface FosterStepSpec {
  number: 1 | 2 | 3
  titleKey: TranslationKey
  descriptionKey: TranslationKey
}

const FOSTER_STEPS: readonly FosterStepSpec[] = [
  {
    number: 1,
    titleKey: 'pages.foster.process.steps.form.title',
    descriptionKey: 'pages.foster.process.steps.form.description',
  },
  {
    number: 2,
    titleKey: 'pages.foster.process.steps.visit.title',
    descriptionKey: 'pages.foster.process.steps.visit.description',
  },
  {
    number: 3,
    titleKey: 'pages.foster.process.steps.home.title',
    descriptionKey: 'pages.foster.process.steps.home.description',
  },
]

export function FosterProcessSection() {
  const { t } = useTranslation()

  const ctaClasses = [
    buttonStyles.button,
    buttonStyles.accentPrimary,
    buttonStyles.md,
  ].join(' ')

  return (
    <PageSection
      id="sollicitud"
      background="default"
      spacing="compact"
      className={styles.section}
      aria-labelledby="acogidas-process-title"
    >
      <div className={styles.sectionContent}>
        <SectionHeading
          id="acogidas-process-title"
          level={2}
          align="center"
          title={t('pages.foster.process.title')}
          className={styles.sectionHeading}
        />

        <ol className={styles.stepsGrid}>
          {FOSTER_STEPS.map((step) => (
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
            {t('pages.foster.process.requirementsNote')}
          </p>

          <a
            href={ACOGIDAS_PAGE_CONFIG.fosterFormUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={ctaClasses}
          >
            <span>{t('pages.foster.process.cta')}</span>
            <ExternalLinkIcon width={18} height={18} />
          </a>
        </div>
      </div>
    </PageSection>
  )
}
