import { PublicFaqSection, type PublicFaqItem } from '../../../components/public'
import { useTranslation } from '../../../i18n'

export function AdoptionsFaqSection() {
  const { t } = useTranslation()

  const faqItems: readonly PublicFaqItem[] = [
    {
      id: 'cost',
      question: t('pages.adoptions.faq.items.cost.question'),
      answer: t('pages.adoptions.faq.items.cost.answer'),
    },
    {
      id: 'fee-includes',
      question: t('pages.adoptions.faq.items.feeIncludes.question'),
      answer: t('pages.adoptions.faq.items.feeIncludes.answer'),
    },
    {
      id: 'other-pets',
      question: t('pages.adoptions.faq.items.otherPets.question'),
      answer: t('pages.adoptions.faq.items.otherPets.answer'),
    },
    {
      id: 'young-children',
      question: t('pages.adoptions.faq.items.youngChildren.question'),
      answer: t('pages.adoptions.faq.items.youngChildren.answer'),
    },
    {
      id: 'gpp-requirements',
      question: t('pages.adoptions.faq.items.gppRequirements.question'),
      answer: t('pages.adoptions.faq.items.gppRequirements.answer'),
    },
    {
      id: 'distance',
      question: t('pages.adoptions.faq.items.distance.question'),
      answer: t('pages.adoptions.faq.items.distance.answer'),
    },
  ]

  return (
    <PublicFaqSection
      headingId="adopciones-faq-title"
      title={t('pages.adoptions.faq.title')}
      description={t('pages.adoptions.faq.subtitle')}
      items={faqItems}
      tone="canvas"
    />
  )
}
