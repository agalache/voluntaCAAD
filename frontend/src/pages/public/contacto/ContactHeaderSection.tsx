import { PageSection } from '../../../components/layout'
import { ChatHeartIcon } from '../../../components/public'
import { useTranslation } from '../../../i18n'
import styles from './ContactHeaderSection.module.css'

export function ContactHeaderSection() {
  const { t } = useTranslation()

  return (
    <PageSection
      background="default"
      spacing="compact"
      className={styles.section}
      aria-labelledby="contact-header-title"
    >
      <div className={styles.headerContent}>
        <span className={styles.iconCircle} aria-hidden="true">
          <ChatHeartIcon width={24} height={24} />
        </span>

        <h1 id="contact-header-title" className={styles.title}>
          {t('pages.contact.header.title')}
        </h1>

        <p className={styles.subtitle}>{t('pages.contact.header.subtitle')}</p>
      </div>
    </PageSection>
  )
}
