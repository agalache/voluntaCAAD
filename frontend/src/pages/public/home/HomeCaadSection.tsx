import { CollaborationIcon, PublicCtaBand } from '../../../components/public'
import { useTranslation } from '../../../i18n'

/**
 * Banda institucional CAAD en la página de inicio.
 * Explica la independencia de VoluntaCAAD y su colaboración con el CAAD del Penedès y Garraf.
 */
export function HomeCaadSection() {
  const { t } = useTranslation()

  return (
    <PublicCtaBand
      id="home-caad-band-title"
      tone="sage"
      eyebrow={t('pages.home.caadBand.eyebrow')}
      title={t('pages.home.caadBand.title')}
      description={t('pages.home.caadBand.description')}
      ctaLabel={t('pages.home.caadBand.cta')}
      ctaTo="/voluntariat"
      icon={<CollaborationIcon width={32} height={32} />}
    />
  )
}
