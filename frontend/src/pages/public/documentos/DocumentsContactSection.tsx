import { ChatHeartIcon, PublicCtaBand } from '../../../components/public'
import { useTranslation } from '../../../i18n'

export function DocumentsContactSection() {
  const { t } = useTranslation()

  return (
    <PublicCtaBand
      id="documents-cta-band-title"
      tone="sage"
      layout="horizontal"
      compact
      title={t('pages.documents.contactBand.title')}
      description={t('pages.documents.contactBand.description')}
      ctaLabel={t('pages.documents.contactBand.cta')}
      ctaTo="/contacte"
      icon={<ChatHeartIcon width={24} height={24} />}
    />
  )
}
