import { Link } from 'react-router-dom'
import { PageSection } from '../../../components/layout'
import {
  ArrowRightIcon,
  CheckIcon,
  ExternalLinkIcon,
} from '../../../components/public'
import { SectionHeading } from '../../../components/ui'
import buttonStyles from '../../../components/ui/Button/Button.module.css'
import cardStyles from '../../../components/ui/Card/Card.module.css'
import { formatNumber, useTranslation } from '../../../i18n'
import { SOCIOS_PAGE_CONFIG } from './sociosConfig'
import styles from './SociosMembershipSection.module.css'

const BENEFIT_KEYS = [
  'pages.membership.join.benefits.continuity',
  'pages.membership.join.benefits.welfare',
  'pages.membership.join.benefits.community',
  'pages.membership.join.benefits.volunteering',
] as const

export function SociosMembershipSection() {
  const { t, language } = useTranslation()
  const formattedFee = `${formatNumber(SOCIOS_PAGE_CONFIG.annualFeeEuros, language)} €`
  const { signupFormUrl } = SOCIOS_PAGE_CONFIG

  const primaryCtaClasses = [
    buttonStyles.button,
    buttonStyles.accentPrimary,
    buttonStyles.md,
    styles.ctaButton,
  ].join(' ')

  return (
    <PageSection
      id="socis"
      background="default"
      spacing="compact"
      className={styles.section}
      aria-labelledby="socios-join-title"
    >
      <div className={styles.sectionContent}>
        <SectionHeading
          id="socios-join-title"
          level={2}
          align="center"
          title={t('pages.membership.join.title')}
          className={styles.sectionHeading}
        />

        <div className={styles.columns}>
          <article
            className={[
              cardStyles.card,
              cardStyles.default,
              cardStyles.sm,
              styles.joinCard,
            ].join(' ')}
          >
            <div className={styles.feeBlock}>
              <p className={styles.feeLabel}>{t('pages.membership.join.feeLabel')}</p>
              <p className={styles.feeAmount}>{formattedFee}</p>
            </div>

            <p className={styles.paymentInfo}>{t('pages.membership.join.paymentInfo')}</p>

            {signupFormUrl ? (
              <a
                href={signupFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={primaryCtaClasses}
              >
                <span>{t('pages.membership.join.cta')}</span>
                <ExternalLinkIcon width={18} height={18} />
              </a>
            ) : (
              <Link to="/contacte" className={primaryCtaClasses}>
                <span>{t('pages.membership.join.cta')}</span>
                <ArrowRightIcon width={18} height={18} />
              </Link>
            )}
          </article>

          <div className={styles.benefitsColumn}>
            <h3 className={styles.benefitsTitle}>
              {t('pages.membership.join.meaningTitle')}
            </h3>
            <ul className={styles.benefitsList}>
              {BENEFIT_KEYS.map((key) => (
                <li key={key} className={styles.benefitItem}>
                  <span className={styles.benefitIcon} aria-hidden="true">
                    <CheckIcon width={14} height={14} />
                  </span>
                  <span>{t(key)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </PageSection>
  )
}
