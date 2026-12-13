import { Link } from 'react-router-dom'
import { PageSection } from '../../../components/layout'
import {
  ArrowRightIcon,
  CalendarIcon,
  ChatHeartIcon,
  CheckIcon,
  MapPinIcon,
} from '../../../components/public'
import buttonStyles from '../../../components/ui/Button/Button.module.css'
import cardStyles from '../../../components/ui/Card/Card.module.css'
import {
  formatDate,
  formatTime,
  type Language,
  MISSING_DISPLAY_VALUE,
  useTranslation,
} from '../../../i18n'
import { type NextTrainingConfig, VOLUNTARIADO_PAGE_CONFIG } from './voluntariadoConfig'
import styles from './VolunteeringTrainingSection.module.css'

const CHECK_KEYS = [
  'pages.volunteering.training.checks.initial',
  'pages.volunteering.training.checks.accompaniedWalk',
] as const

function resolveTrainingSchedule(
  config: NextTrainingConfig,
  language: Language,
  pendingLabel: string,
): { dateLabel: string; timeLabel: string | null } {
  if (!config.dateIso) {
    return { dateLabel: pendingLabel, timeLabel: null }
  }

  const formattedDate = formatDate(config.dateIso, language, 'long')
  if (formattedDate === MISSING_DISPLAY_VALUE) {
    return { dateLabel: pendingLabel, timeLabel: null }
  }

  if (!config.startTime) {
    return { dateLabel: formattedDate, timeLabel: null }
  }

  const formattedStart = formatTime(config.startTime, language)
  if (formattedStart === MISSING_DISPLAY_VALUE) {
    return { dateLabel: formattedDate, timeLabel: null }
  }

  if (config.endTime) {
    const formattedEnd = formatTime(config.endTime, language)
    if (formattedEnd !== MISSING_DISPLAY_VALUE) {
      return {
        dateLabel: formattedDate,
        timeLabel: `${formattedStart} – ${formattedEnd}`,
      }
    }
  }

  return { dateLabel: formattedDate, timeLabel: formattedStart }
}

export function VolunteeringTrainingSection() {
  const { t, language } = useTranslation()
  const { nextTraining } = VOLUNTARIADO_PAGE_CONFIG

  const { dateLabel, timeLabel } = resolveTrainingSchedule(
    nextTraining,
    language,
    t('pages.volunteering.training.card.pending'),
  )

  const ctaClasses = [
    buttonStyles.button,
    buttonStyles.accentSage,
    buttonStyles.md,
    styles.ctaButton,
  ].join(' ')

  return (
    <PageSection
      id="formacio"
      background="default"
      spacing="compact"
      className={styles.section}
      aria-labelledby="voluntariado-training-title"
    >
      <div className={styles.columns}>
        <div className={styles.infoColumn}>
          <p className={styles.eyebrow}>
            <ChatHeartIcon width={16} height={16} className={styles.eyebrowIcon} />
            <span>{t('pages.volunteering.training.eyebrow')}</span>
          </p>

          <h2 id="voluntariado-training-title" className={styles.title}>
            {t('pages.volunteering.training.title')}
          </h2>

          <p className={styles.description}>
            {t('pages.volunteering.training.description')}
          </p>

          <ul className={styles.checksList}>
            {CHECK_KEYS.map((key) => (
              <li key={key} className={styles.checkItem}>
                <span className={styles.checkBadge} aria-hidden="true">
                  <CheckIcon width={14} height={14} />
                </span>
                <span>{t(key)}</span>
              </li>
            ))}
          </ul>
        </div>

        <article
          className={[
            cardStyles.card,
            cardStyles.default,
            cardStyles.sm,
            styles.trainingCard,
          ].join(' ')}
        >
          <div className={styles.cardHeader}>
            <span className={styles.calendarBox} aria-hidden="true">
              <CalendarIcon width={22} height={22} />
            </span>

            <div className={styles.headerText}>
              <h3 className={styles.cardLabel}>
                {t('pages.volunteering.training.card.heading')}
              </h3>
              <p className={styles.dateDisplay}>{dateLabel}</p>
              {timeLabel ? <p className={styles.timeDisplay}>{timeLabel}</p> : null}
            </div>
          </div>

          <p className={styles.locationRow}>
            <MapPinIcon width={15} height={15} className={styles.locationIcon} />
            <span>{nextTraining.location}</span>
          </p>

          <p className={styles.cardNote}>
            {t('pages.volunteering.training.card.note')}
          </p>

          <Link to="#inscripcio" className={ctaClasses}>
            <span>{t('pages.volunteering.training.card.cta')}</span>
            <ArrowRightIcon width={18} height={18} />
          </Link>
        </article>
      </div>
    </PageSection>
  )
}
