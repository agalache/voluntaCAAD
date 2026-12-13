import { PublicFaqSection, type PublicFaqItem } from '../../../components/public'
import { formatNumber, useTranslation } from '../../../i18n'
import { SOCIOS_PAGE_CONFIG } from './sociosConfig'

export function SociosFaqSection() {
  const { t, language } = useTranslation()
  const formattedFee = `${formatNumber(SOCIOS_PAGE_CONFIG.annualFeeEuros, language)} €`

  const faqItems: readonly PublicFaqItem[] = [
    {
      id: 'volunteer-required',
      question: t('pages.membership.faq.items.volunteerRequired.question'),
      answer: t('pages.membership.faq.items.volunteerRequired.answer'),
    },
    {
      id: 'annual-fee',
      question: t('pages.membership.faq.items.annualFee.question'),
      answer: t('pages.membership.faq.items.annualFee.answer', { amount: formattedFee }),
    },
    {
      id: 'renewal-date',
      question: t('pages.membership.faq.items.renewalDate.question'),
      answer: t('pages.membership.faq.items.renewalDate.answer'),
    },
    {
      id: 'donate-without-membership',
      question: t('pages.membership.faq.items.donateWithoutMembership.question'),
      answer: t('pages.membership.faq.items.donateWithoutMembership.answer'),
    },
    {
      id: 'become-volunteer',
      question: t('pages.membership.faq.items.becomeVolunteer.question'),
      answer: t('pages.membership.faq.items.becomeVolunteer.answer'),
      link: {
        label: t('pages.membership.faq.items.becomeVolunteer.linkLabel'),
        to: '/voluntariat',
      },
    },
  ]

  return (
    <PublicFaqSection
      headingId="socios-faq-title"
      title={t('pages.membership.faq.title')}
      items={faqItems}
      tone="canvas"
    />
  )
}
