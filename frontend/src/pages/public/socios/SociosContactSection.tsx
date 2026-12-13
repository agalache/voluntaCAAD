import { ChatHeartIcon, MailIcon, PublicCtaBand } from '../../../components/public'
import { useTranslation } from '../../../i18n'

export function SociosContactSection() {
  const { t } = useTranslation()

  return (
    <PublicCtaBand
      id="socios-contact-band-title"
      tone="raspberry"
      layout="centered"
      compact
      title={t('pages.membership.contactBand.title')}
      description={t('pages.membership.contactBand.description')}
      ctaLabel={t('pages.membership.contactBand.cta')}
      ctaTo="/contacte"
      icon={<ChatHeartIcon width={24} height={24} />}
      ctaIconLeft={<MailIcon width={18} height={18} />}
    />
  )
}
