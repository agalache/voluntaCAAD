import { Card, SectionHeading } from '../../../components/ui'
import {
  compareLocalizedStrings,
  formatCurrencyFromCents,
  formatDate,
  formatDateTime,
  formatNumber,
  formatPercentage,
  formatTime,
  formatWeekday,
} from '../../../i18n'
import styles from '../DesignSystemPage.module.css'

const SAMPLE_NAMES = ['Óscar', 'alba', 'Àlex', 'Íria', 'Éric', 'Marc']

export function LocalizedFormatsSection() {
  const sortedCa = [...SAMPLE_NAMES].sort((a, b) =>
    compareLocalizedStrings(a, b, 'ca'),
  )
  const sortedEs = [...SAMPLE_NAMES].sort((a, b) =>
    compareLocalizedStrings(a, b, 'es'),
  )

  const rows: Array<{ label: string; ca: string; es: string }> = [
    {
      label: 'Fecha civil corta (2026-12-06)',
      ca: formatDate('2026-12-06', 'ca', 'short'),
      es: formatDate('2026-12-06', 'es', 'short'),
    },
    {
      label: 'Fecha civil larga (2026-12-06)',
      ca: formatDate('2026-12-06', 'ca', 'long'),
      es: formatDate('2026-12-06', 'es', 'long'),
    },
    {
      label: 'Fecha y hora UTC → Europe/Madrid (2026-12-06T08:30:00Z)',
      ca: formatDateTime('2026-12-06T08:30:00Z', 'ca', 'medium'),
      es: formatDateTime('2026-12-06T08:30:00Z', 'es', 'medium'),
    },
    {
      label: 'Hora local de turno (09:30)',
      ca: formatTime('09:30', 'ca'),
      es: formatTime('09:30', 'es'),
    },
    {
      label: 'Día de la semana (2026-12-06)',
      ca: formatWeekday('2026-12-06', 'ca', 'long'),
      es: formatWeekday('2026-12-06', 'es', 'long'),
    },
    {
      label: 'Número entero (12450)',
      ca: formatNumber(12450, 'ca'),
      es: formatNumber(12450, 'es'),
    },
    {
      label: 'Número decimal (1245.75)',
      ca: formatNumber(1245.75, 'ca', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      es: formatNumber(1245.75, 'es', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
    },
    {
      label: 'Cuota 2026 (1500 céntimos)',
      ca: formatCurrencyFromCents(1500, 'ca'),
      es: formatCurrencyFromCents(1500, 'es'),
    },
    {
      label: 'Cuota 2027 (2000 céntimos)',
      ca: formatCurrencyFromCents(2000, 'ca'),
      es: formatCurrencyFromCents(2000, 'es'),
    },
    {
      label: 'Donación ficticia (3000 céntimos)',
      ca: formatCurrencyFromCents(3000, 'ca'),
      es: formatCurrencyFromCents(3000, 'es'),
    },
    {
      label: 'Porcentaje (0.754)',
      ca: formatPercentage(0.754, 'ca'),
      es: formatPercentage(0.754, 'es'),
    },
    {
      label: 'Ordenación alfabética ficticia',
      ca: sortedCa.join(' · '),
      es: sortedEs.join(' · '),
    },
    {
      label: 'Datos ausentes / inválidos',
      ca: `${formatDate(null, 'ca')} / ${formatCurrencyFromCents(undefined, 'ca')} / ${formatNumber(Number.NaN, 'ca')}`,
      es: `${formatDate(null, 'es')} / ${formatCurrencyFromCents(undefined, 'es')} / ${formatNumber(Number.NaN, 'es')}`,
    },
  ]

  return (
    <section
      id="sec-formats-localitzats"
      className={styles.section}
      aria-labelledby="heading-formats-localitzats"
    >
      <SectionHeading
        id="heading-formats-localitzats"
        level={2}
        title="15. Formats localitzats"
        description="Comparativa directa CA / ES mediante Intl nativo sin alterar el idioma global ni la preferencia almacenada (solo datos ficticios)."
      />

      <div className={`${styles.grid} ${styles.gridTwo}`}>
        <Card padding="md">
          <SectionHeading level={3} title="Català (ca-ES)" />
          <dl className={styles.stack}>
            {rows.map((row) => (
              <div key={`ca-${row.label}`}>
                <dt className={styles.metaText}>{row.label}</dt>
                <dd lang="ca">{row.ca}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card padding="md">
          <SectionHeading level={3} title="Castellano (es-ES)" />
          <dl className={styles.stack}>
            {rows.map((row) => (
              <div key={`es-${row.label}`}>
                <dt className={styles.metaText}>{row.label}</dt>
                <dd lang="es">{row.es}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>
    </section>
  )
}
