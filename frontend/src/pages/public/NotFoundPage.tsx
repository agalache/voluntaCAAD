import { Link } from 'react-router-dom'
import { PageSection } from '../../components/layout'
import { SectionHeading } from '../../components/ui'
import { useTranslation } from '../../i18n'
import styles from './NotFoundPage.module.css'
import { NOT_FOUND_CONTENT_KEYS } from './publicPagesContent'

export function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <PageSection container="reading" spacing="generous">
      <div className={styles.content}>
        <p className={styles.code} aria-hidden="true">
          {NOT_FOUND_CONTENT_KEYS.code}
        </p>

        <SectionHeading
          level={1}
          align="center"
          title={t(NOT_FOUND_CONTENT_KEYS.titleKey)}
          description={t(NOT_FOUND_CONTENT_KEYS.descriptionKey)}
        />

        <p className={styles.secondaryMessage}>
          {t(NOT_FOUND_CONTENT_KEYS.secondaryMessageKey)}
        </p>

        <div className={styles.actions}>
          <Link to="/" className={styles.primaryAction}>
            {t(NOT_FOUND_CONTENT_KEYS.primaryActionKey)}
          </Link>
          <Link to="/contacte" className={styles.secondaryAction}>
            {t(NOT_FOUND_CONTENT_KEYS.secondaryActionKey)}
          </Link>
        </div>
      </div>
    </PageSection>
  )
}
