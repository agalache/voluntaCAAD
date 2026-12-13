import { Link } from 'react-router-dom'
import { PageSection } from '../../../components/layout'
import {
  ArrowRightIcon,
  CheckIcon,
  ChevronDownIcon,
  CopyIcon,
  HeartIcon,
  MailIcon,
} from '../../../components/public'
import { Button, SectionHeading } from '../../../components/ui'
import { useClipboardCopy } from '../../../hooks/useClipboardCopy'
import { formatNumber, useTranslation } from '../../../i18n'
import { VOLUNTARIADO_PAGE_CONFIG } from './voluntariadoConfig'
import styles from './VolunteeringOnboardingSection.module.css'

export function VolunteeringOnboardingSection() {
  const { t, language } = useTranslation()
  const { copyState, copyText } = useClipboardCopy()

  const formattedFee = `${formatNumber(VOLUNTARIADO_PAGE_CONFIG.annualFeeEuros, language)} €`
  const { signupFormUrl, contactEmail, bankTransfer } = VOLUNTARIADO_PAGE_CONFIG

  return (
    <PageSection
      id="inscripcio"
      background="surface"
      spacing="compact"
      className={styles.section}
      aria-labelledby="voluntariado-onboarding-title"
    >
      <div className={styles.sectionContent}>
        <SectionHeading
          id="voluntariado-onboarding-title"
          level={2}
          align="center"
          title={t('pages.volunteering.onboarding.title')}
          description={t('pages.volunteering.onboarding.subtitle')}
          className={styles.sectionHeading}
        />

        <ol className={styles.timeline}>
          <li className={styles.step}>
            <div className={styles.markerTrack} aria-hidden="true">
              <span className={styles.stepCircle}>1</span>
              <span className={styles.stepLine} />
            </div>

            <div className={styles.stepBody}>
              <h3 className={styles.stepTitle}>
                {t('pages.volunteering.onboarding.steps.form.title')}
              </h3>
              <p className={styles.stepDescription}>
                {t('pages.volunteering.onboarding.steps.form.description')}
              </p>
              <a
                href={signupFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.formLink}
              >
                <span>{t('pages.volunteering.onboarding.steps.form.cta')}</span>
                <ArrowRightIcon width={18} height={18} className={styles.inlineIcon} />
              </a>
            </div>
          </li>

          <li className={styles.step}>
            <div className={styles.markerTrack} aria-hidden="true">
              <span className={styles.stepCircle}>2</span>
              <span className={styles.stepLine} />
            </div>

            <div className={styles.stepBody}>
              <h3 className={styles.stepTitle}>
                {t('pages.volunteering.onboarding.steps.fee.title')}
              </h3>
              <p className={styles.stepDescription}>
                {t('pages.volunteering.onboarding.steps.fee.description', {
                  amount: formattedFee,
                })}
              </p>

              <div className={styles.bankCard}>
                <dl className={styles.bankList}>
                  <div className={styles.bankRow}>
                    <dt className={styles.bankLabel}>
                      {t('pages.volunteering.onboarding.steps.fee.beneficiaryLabel')}
                    </dt>
                    <dd className={styles.bankValue}>{bankTransfer.accountHolder}</dd>
                  </div>

                  <div className={styles.ibanRow}>
                    <div className={styles.ibanInline}>
                      <dt className={styles.bankLabel}>
                        {t('pages.volunteering.onboarding.steps.fee.ibanLabel')}
                      </dt>
                      <dd className={styles.ibanValue}>{bankTransfer.ibanDisplay}</dd>
                    </div>

                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={
                        copyState === 'copied' ? (
                          <CheckIcon width={16} height={16} />
                        ) : (
                          <CopyIcon width={16} height={16} />
                        )
                      }
                      onClick={() => {
                        void copyText(bankTransfer.ibanDisplay)
                      }}
                    >
                      {t('pages.volunteering.onboarding.steps.fee.copyCta')}
                    </Button>
                  </div>

                  {copyState === 'copied' || copyState === 'error' ? (
                    <div role="status" aria-live="polite">
                      {copyState === 'copied' ? (
                        <p className={styles.copyFeedback}>
                          {t('pages.volunteering.onboarding.steps.fee.copiedFeedback')}
                        </p>
                      ) : (
                        <p className={styles.copyError}>
                          {t('pages.volunteering.onboarding.steps.fee.copyErrorFeedback')}
                        </p>
                      )}
                    </div>
                  ) : null}

                  <div className={styles.bankRow}>
                    <dt className={styles.bankLabel}>
                      {t('pages.volunteering.onboarding.steps.fee.conceptLabel')}
                    </dt>
                    <dd className={styles.bankValue}>
                      {t('pages.volunteering.onboarding.steps.fee.conceptValue')}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </li>

          <li className={styles.step}>
            <div className={styles.markerTrack} aria-hidden="true">
              <span className={styles.stepCircle}>3</span>
              <span className={styles.stepLine} />
            </div>

            <div className={styles.stepBody}>
              <h3 className={styles.stepTitle}>
                {t('pages.volunteering.onboarding.steps.receipt.title')}
              </h3>
              <p className={styles.stepDescription}>
                {t('pages.volunteering.onboarding.steps.receipt.description')}
              </p>
              <a href={`mailto:${contactEmail}`} className={styles.emailLink}>
                <MailIcon width={18} height={18} className={styles.inlineIcon} />
                <span className={styles.emailText}>{contactEmail}</span>
              </a>
            </div>
          </li>

          <li className={styles.step}>
            <div className={styles.markerTrack} aria-hidden="true">
              <span className={styles.stepCircle}>4</span>
              <span className={styles.stepLine} />
            </div>

            <div className={styles.stepBody}>
              <h3 className={styles.stepTitle}>
                {t('pages.volunteering.onboarding.steps.training.title')}
              </h3>
              <p className={styles.stepDescription}>
                {t('pages.volunteering.onboarding.steps.training.description')}
              </p>
              <Link to="#formacio" className={styles.anchorLink}>
                <span>{t('pages.volunteering.onboarding.steps.training.cta')}</span>
                <ChevronDownIcon width={18} height={18} className={styles.inlineIcon} />
              </Link>
            </div>
          </li>

          <li className={styles.step}>
            <div className={styles.markerTrack} aria-hidden="true">
              <span className={styles.stepCircle}>5</span>
            </div>

            <div className={[styles.stepBody, styles.stepBodyLast].join(' ')}>
              <h3 className={styles.stepTitle}>
                {t('pages.volunteering.onboarding.steps.start.title')}
              </h3>
              <p className={styles.stepDescription}>
                {t('pages.volunteering.onboarding.steps.start.description')}
              </p>
              <p className={styles.welcomeMessage}>
                <HeartIcon width={18} height={18} className={styles.inlineIcon} />
                <span>{t('pages.volunteering.onboarding.steps.start.welcome')}</span>
              </p>
            </div>
          </li>
        </ol>
      </div>
    </PageSection>
  )
}
