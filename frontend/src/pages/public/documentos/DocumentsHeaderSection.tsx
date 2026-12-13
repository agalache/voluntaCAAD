import { PageSection } from '../../../components/layout'
import { FolderIcon } from '../../../components/public'
import { useTranslation } from '../../../i18n'
import styles from './DocumentsHeaderSection.module.css'

export function DocumentsHeaderSection() {
  const { t } = useTranslation()

  return (
    <PageSection
      background="default"
      spacing="compact"
      className={styles.section}
      aria-labelledby="documents-header-title"
    >
      <div className={styles.headerContent}>
        <span className={styles.iconCircle} aria-hidden="true">
          <FolderIcon width={24} height={24} />
        </span>

        <h1 id="documents-header-title" className={styles.title}>
          {t('pages.documents.header.title')}
        </h1>

        <p className={styles.subtitle}>{t('pages.documents.header.subtitle')}</p>
      </div>
    </PageSection>
  )
}
