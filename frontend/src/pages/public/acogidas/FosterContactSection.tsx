import { HomeIcon, PublicCtaBand } from '../../../components/public'
import { useTranslation } from '../../../i18n'
import { ACOGIDAS_PAGE_CONFIG } from './acogidasConfig'

export function FosterContactSection() {
  const { t } = useTranslation()

  return (
    <PublicCtaBand
      id="acogidas-cta-band-title"
      tone="raspberry"
      layout="centered"
      compact
      plainIcon
      icon={<HomeIcon width={32} height={32} />}
      title={t('pages.foster.ctaBand.title')}
      description={t('pages.foster.ctaBand.description')}
      ctaLabel={t('pages.foster.ctaBand.primaryCta')}
      ctaTo={ACOGIDAS_PAGE_CONFIG.fosterFormUrl}
      ctaExternal
      secondaryLinkLabel={t('pages.foster.ctaBand.secondaryLink')}
      secondaryLinkTo="/contacte"
    />
  )
}
