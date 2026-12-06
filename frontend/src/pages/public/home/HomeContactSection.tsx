import { ChatHeartIcon, MailIcon, PublicCtaBand } from '../../../components/public'
import { useTranslation } from '../../../i18n'

/**
 * Llamada a la acción de contacto al final de la página de inicio,
 * entre la banda institucional CAAD y el pie de página público.
 */
export function HomeContactSection() {
  const { t } = useTranslation()

  return (
    <PublicCtaBand
      id="home-contact-band-title"
      tone="raspberry"
      layout="centered"
      title={t('pages.home.contactBand.title')}
      description={t('pages.home.contactBand.description')}
      ctaLabel={t('pages.home.contactBand.cta')}
      ctaTo="/contacte"
      icon={<ChatHeartIcon width={30} height={30} />}
      ctaIconLeft={<MailIcon width={18} height={18} />}
    />
  )
}
