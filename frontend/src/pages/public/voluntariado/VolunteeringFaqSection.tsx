import { PublicFaqSection, type PublicFaqItem } from '../../../components/public'
import { formatNumber, useTranslation } from '../../../i18n'
import { VOLUNTARIADO_PAGE_CONFIG } from './voluntariadoConfig'

export function VolunteeringFaqSection() {
  const { t, language } = useTranslation()
  const formattedFee = `${formatNumber(VOLUNTARIADO_PAGE_CONFIG.annualFeeEuros, language)} €`

  const faqItems: readonly PublicFaqItem[] = [
    {
      id: 'minimum-days',
      question: t('pages.volunteering.faq.items.minimumDays.question'),
      answer: t('pages.volunteering.faq.items.minimumDays.answer'),
    },
    {
      id: 'experience',
      question: t('pages.volunteering.faq.items.experience.question'),
      answer: t('pages.volunteering.faq.items.experience.answer'),
    },
    {
      id: 'companions',
      question: t('pages.volunteering.faq.items.companions.question'),
      answer: t('pages.volunteering.faq.items.companions.answer'),
      link: {
        label: t('pages.volunteering.faq.items.companions.linkLabel'),
        to: '/contacte',
      },
    },
    {
      id: 'annual-renewal',
      question: t('pages.volunteering.faq.items.annualRenewal.question'),
      answer: t('pages.volunteering.faq.items.annualRenewal.answer', {
        amount: formattedFee,
      }),
    },
    {
      id: 'without-walking-dogs',
      question: t('pages.volunteering.faq.items.withoutWalkingDogs.question'),
      answer: t('pages.volunteering.faq.items.withoutWalkingDogs.answer'),
    },
    {
      id: 'gpp-license',
      question: t('pages.volunteering.faq.items.gppLicense.question'),
      answer: t('pages.volunteering.faq.items.gppLicense.answer'),
    },
  ]

  return (
    <PublicFaqSection
      headingId="voluntariado-faq-title"
      title={t('pages.volunteering.faq.title')}
      description={t('pages.volunteering.faq.subtitle')}
      items={faqItems}
      tone="canvas"
    />
  )
}
