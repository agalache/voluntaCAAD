import { PageSection } from '../../../components/layout'
import {
  CalendarIcon,
  CalendarOffIcon,
  CatIcon,
  DogIcon,
  SunIcon,
  SunriseIcon,
  SunsetIcon,
} from '../../../components/public'
import { SectionHeading } from '../../../components/ui'
import { formatTime, type Language, useTranslation } from '../../../i18n'
import { type ShiftTimeRange, VOLUNTARIADO_PAGE_CONFIG } from './voluntariadoConfig'
import styles from './VolunteeringScheduleSection.module.css'

function formatShiftRange(range: ShiftTimeRange, language: Language): string {
  return `${formatTime(range.startTime, language)}–${formatTime(range.endTime, language)}`
}

export function VolunteeringScheduleSection() {
  const { t, language } = useTranslation()
  const { schedules } = VOLUNTARIADO_PAGE_CONFIG

  return (
    <PageSection
      id="horaris"
      background="surface"
      spacing="compact"
      className={styles.section}
      aria-labelledby="voluntariado-schedule-title"
    >
      <div className={styles.sectionContent}>
        <SectionHeading
          id="voluntariado-schedule-title"
          level={2}
          align="center"
          title={t('pages.volunteering.schedule.title')}
          description={t('pages.volunteering.schedule.subtitle')}
          className={styles.sectionHeading}
        />

        <div className={styles.scheduleContainer}>
          <div className={styles.tableCard}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col" className={styles.thSchedule}>
                    {t('pages.volunteering.schedule.table.colSchedule')}
                  </th>
                  <th scope="col" className={styles.thDogs}>
                    <span className={styles.thLabel}>
                      <DogIcon width={18} height={18} className={styles.headerIcon} />
                      <span>{t('pages.volunteering.schedule.table.colDogs')}</span>
                    </span>
                  </th>
                  <th scope="col" className={styles.thCats}>
                    <span className={styles.thLabel}>
                      <CatIcon width={18} height={18} className={styles.headerIcon} />
                      <span>{t('pages.volunteering.schedule.table.colCats')}</span>
                    </span>
                  </th>
                </tr>
              </thead>

              <tbody>
                {schedules.map((row) => {
                  const isMorning = row.id === 'morning'
                  const nameKey = isMorning
                    ? 'pages.volunteering.schedule.table.morning.name'
                    : 'pages.volunteering.schedule.table.afternoon.name'
                  const daysKey = isMorning
                    ? 'pages.volunteering.schedule.table.morning.days'
                    : 'pages.volunteering.schedule.table.afternoon.days'

                  return (
                    <tr key={row.id}>
                      <th scope="row" className={styles.shiftCell}>
                        <div className={styles.shiftInfo}>
                          {isMorning ? (
                            <SunriseIcon width={18} height={18} className={styles.shiftIcon} />
                          ) : (
                            <SunsetIcon width={18} height={18} className={styles.shiftIcon} />
                          )}
                          <div className={styles.shiftText}>
                            <span className={styles.shiftName}>{t(nameKey)}</span>
                            <span className={styles.shiftDays}>{t(daysKey)}</span>
                          </div>
                        </div>
                      </th>
                      <td className={styles.hoursCell}>
                        {formatShiftRange(row.dogs, language)}
                      </td>
                      <td className={styles.hoursCell}>
                        {formatShiftRange(row.cats, language)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          <div className={styles.noticesGrid}>
            <div className={styles.noticeSummer}>
              <h3 className={styles.noticeTitleSummer}>
                <SunIcon width={18} height={18} className={styles.noticeIcon} />
                <span>{t('pages.volunteering.schedule.notices.summer.title')}</span>
              </h3>
              <p className={styles.noticeText}>
                {t('pages.volunteering.schedule.notices.summer.description')}
              </p>
            </div>

            <div className={styles.noticeHolidays}>
              <h3 className={styles.noticeTitleNeutral}>
                <CalendarOffIcon width={18} height={18} className={styles.noticeIcon} />
                <span>{t('pages.volunteering.schedule.notices.holidays.title')}</span>
              </h3>
              <p className={styles.noticeText}>
                {t('pages.volunteering.schedule.notices.holidays.description')}
              </p>
            </div>
          </div>

          <div className={styles.closingBlock}>
            <span className={styles.closingIcon} aria-hidden="true">
              <CalendarIcon width={20} height={20} />
            </span>
            <div className={styles.closingContent}>
              <h3 className={styles.closingTitle}>
                {t('pages.volunteering.schedule.closing.title')}
              </h3>
              <p className={styles.closingDescription}>
                {t('pages.volunteering.schedule.closing.description')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </PageSection>
  )
}
