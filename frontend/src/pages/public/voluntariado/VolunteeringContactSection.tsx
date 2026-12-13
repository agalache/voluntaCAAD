import { HeartIcon, PublicCtaBand } from '../../../components/public'
import { useTranslation } from '../../../i18n'

export function VolunteeringContactSection() {
  const { t } = useTranslation()

  return (
    <PublicCtaBand
      id="voluntariado-cta-band-title"
      tone="raspberry"
      layout="centered"
      compact
      plainIcon
      icon={<HeartIcon width={32} height={32} />}
      title={t('pages.volunteering.ctaBand.title')}
      description={t('pages.volunteering.ctaBand.description')}
      ctaLabel={t('pages.volunteering.ctaBand.primaryCta')}
      ctaTo="#inscripcio"
      secondaryLinkLabel={t('pages.volunteering.ctaBand.secondaryLink')}
      secondaryLinkTo="/contacte"
    />
  )
}
