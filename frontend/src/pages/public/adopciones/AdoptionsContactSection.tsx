import { HeartIcon, PublicCtaBand, WhatsAppIcon } from '../../../components/public'
import { PUBLIC_SOCIAL_CHANNELS } from '../../../config/publicSocialConfig'
import { useTranslation } from '../../../i18n'
import { ADOPCIONES_PAGE_CONFIG } from './adopcionesConfig'

export function AdoptionsContactSection() {
  const { t } = useTranslation()
  const whatsappUrl =
    typeof PUBLIC_SOCIAL_CHANNELS.whatsapp === 'string'
      ? PUBLIC_SOCIAL_CHANNELS.whatsapp.trim()
      : ''

  return (
    <PublicCtaBand
      id="adopciones-cta-band-title"
      tone="raspberry"
      layout="centered"
      compact
      plainIcon
      icon={<HeartIcon width={32} height={32} />}
      title={t('pages.adoptions.ctaBand.title')}
      description={t('pages.adoptions.ctaBand.description')}
      ctaLabel={t('pages.adoptions.ctaBand.primaryCta')}
      ctaTo={ADOPCIONES_PAGE_CONFIG.animalsCatalogUrl}
      ctaExternal
      secondaryLinkLabel={
        whatsappUrl.length > 0 ? t('pages.adoptions.ctaBand.secondaryLink') : undefined
      }
      secondaryLinkTo={whatsappUrl.length > 0 ? whatsappUrl : undefined}
      secondaryLinkExternal={whatsappUrl.length > 0}
      secondaryLinkIcon={
        whatsappUrl.length > 0 ? <WhatsAppIcon width={16} height={16} /> : undefined
      }
    />
  )
}
