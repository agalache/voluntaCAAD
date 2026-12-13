import { PageSection } from '../../../components/layout'
import { DocumentIcon, DownloadIcon } from '../../../components/public'
import cardStyles from '../../../components/ui/Card/Card.module.css'
import { useTranslation } from '../../../i18n'
import { DOCUMENTOS_PAGE_CONFIG } from './documentosConfig'
import styles from './DocumentsListSection.module.css'

export function DocumentsListSection() {
  const { t } = useTranslation()

  return (
    <PageSection
      background="default"
      spacing="compact"
      aria-label={t('pages.documents.header.title')}
    >
      <div className={styles.sectionContent}>
        <p className={styles.intro}>{t('pages.documents.list.intro')}</p>

        <ul className={styles.list}>
          {DOCUMENTOS_PAGE_CONFIG.map((doc) => {
            const validUrl =
              typeof doc.url === 'string' && doc.url.trim().length > 0
                ? doc.url.trim()
                : null

            return (
              <li
                key={doc.id}
                className={[
                  cardStyles.card,
                  cardStyles.default,
                  cardStyles.sm,
                  styles.card,
                ].join(' ')}
              >
                <div className={styles.cardMain}>
                  <span className={styles.docIconBox} aria-hidden="true">
                    <DocumentIcon width={22} height={22} />
                  </span>

                  <div className={styles.cardText}>
                    <h2 className={styles.cardTitle}>{t(doc.titleKey)}</h2>
                    <p className={styles.cardDescription}>{t(doc.descriptionKey)}</p>
                  </div>
                </div>

                <div className={styles.cardStatus}>
                  {validUrl ? (
                    <a
                      href={validUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.downloadLink}
                    >
                      <span>{t('pages.documents.list.download')}</span>
                      <DownloadIcon width={18} height={18} />
                    </a>
                  ) : (
                    <>
                      <span className={styles.comingSoon}>
                        {t('pages.documents.list.comingSoon')}
                      </span>
                      <span className={styles.downloadDisabled} aria-hidden="true">
                        <DownloadIcon width={20} height={20} />
                      </span>
                    </>
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      </div>
    </PageSection>
  )
}
