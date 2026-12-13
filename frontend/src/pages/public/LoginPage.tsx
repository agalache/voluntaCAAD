import { Link } from 'react-router-dom'
import { PageSection } from '../../components/layout'
import {
  ArrowRightIcon,
  CalendarIcon,
  LockIcon,
  PawIcon,
  UserIcon,
} from '../../components/public'
import { Badge } from '../../components/ui'
import buttonStyles from '../../components/ui/Button/Button.module.css'
import cardStyles from '../../components/ui/Card/Card.module.css'
import { useTranslation } from '../../i18n'
import styles from './LoginPage.module.css'

export function LoginPage() {
  const { t } = useTranslation()

  const ctaClasses = [
    buttonStyles.button,
    buttonStyles.accentPrimary,
    buttonStyles.md,
  ].join(' ')

  return (
    <PageSection
      background="default"
      spacing="compact"
      aria-labelledby="login-coming-soon-title"
    >
      <article
        className={[cardStyles.card, cardStyles.default, cardStyles.md, styles.card].join(
          ' ',
        )}
      >
        <span className={styles.iconCircle} aria-hidden="true">
          <LockIcon width={22} height={22} />
        </span>

        <div className={styles.headerGroup}>
          <Badge variant="neutral">{t('auth.login.badge')}</Badge>
          <h1 id="login-coming-soon-title" className={styles.title}>
            {t('auth.login.title')}
          </h1>
        </div>

        <p className={styles.lead}>{t('auth.login.lead')}</p>

        <div className={styles.featuresBlock}>
          <p className={styles.featuresTitle}>{t('auth.login.featuresTitle')}</p>
          <ul className={styles.featuresList}>
            <li className={styles.featureItem}>
              <span className={styles.featureIcon} aria-hidden="true">
                <UserIcon width={18} height={18} />
              </span>
              <span>{t('auth.login.features.profile')}</span>
            </li>
            <li className={styles.featureItem}>
              <span className={styles.featureIcon} aria-hidden="true">
                <PawIcon width={18} height={18} />
              </span>
              <span>{t('auth.login.features.animals')}</span>
            </li>
            <li className={styles.featureItem}>
              <span className={styles.featureIcon} aria-hidden="true">
                <CalendarIcon width={18} height={18} />
              </span>
              <span>{t('auth.login.features.volunteering')}</span>
            </li>
          </ul>
        </div>

        <p className={styles.closing}>{t('auth.login.closing')}</p>

        <Link to="/" className={ctaClasses}>
          <span>{t('auth.login.backHomeCta')}</span>
          <ArrowRightIcon width={18} height={18} />
        </Link>
      </article>
    </PageSection>
  )
}
