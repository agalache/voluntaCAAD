import { useTranslation } from '../../../i18n'
import styles from './LanguageSelector.module.css'

export interface LanguageSelectorProps {
  className?: string
}

export function LanguageSelector({ className }: LanguageSelectorProps) {
  const { language, setLanguage, t } = useTranslation()

  const groupClasses = [styles.group, className].filter(Boolean).join(' ')
  const caClasses = [styles.button, language === 'ca' ? styles.active : '']
    .filter(Boolean)
    .join(' ')
  const esClasses = [styles.button, language === 'es' ? styles.active : '']
    .filter(Boolean)
    .join(' ')

  return (
    <div
      role="group"
      aria-label={t('accessibility.languageSelector')}
      className={groupClasses}
    >
      <button
        type="button"
        lang="ca"
        aria-label={t('accessibility.languages.ca')}
        aria-pressed={language === 'ca'}
        onClick={() => setLanguage('ca')}
        className={caClasses}
      >
        {t('accessibility.languageCodes.ca')}
      </button>

      <span className={styles.separator} aria-hidden="true">
        |
      </span>

      <button
        type="button"
        lang="es"
        aria-label={t('accessibility.languages.es')}
        aria-pressed={language === 'es'}
        onClick={() => setLanguage('es')}
        className={esClasses}
      >
        {t('accessibility.languageCodes.es')}
      </button>
    </div>
  )
}
