import { PublicFaqSection, type PublicFaqItem } from '../../../components/public'
import { useTranslation } from '../../../i18n'

export function FosterFaqSection() {
  const { t } = useTranslation()

  const faqItems: readonly PublicFaqItem[] = [
    {
      id: 'expenses',
      question: t('pages.foster.faq.items.expenses.question'),
      answer: t('pages.foster.faq.items.expenses.answer'),
    },
    {
      id: 'veterinary-follow-up',
      question: t('pages.foster.faq.items.veterinaryFollowUp.question'),
      answer: t('pages.foster.faq.items.veterinaryFollowUp.answer'),
    },
    {
      id: 'veterinary-emergency',
      question: t('pages.foster.faq.items.veterinaryEmergency.question'),
      answer: t('pages.foster.faq.items.veterinaryEmergency.answer'),
    },
    {
      id: 'other-pets',
      question: t('pages.foster.faq.items.otherPets.question'),
      answer: t('pages.foster.faq.items.otherPets.answer'),
    },
    {
      id: 'young-children',
      question: t('pages.foster.faq.items.youngChildren.question'),
      answer: t('pages.foster.faq.items.youngChildren.answer'),
    },
    {
      id: 'gpp-dogs',
      question: t('pages.foster.faq.items.gppDogs.question'),
      answer: t('pages.foster.faq.items.gppDogs.answer'),
    },
    {
      id: 'chosen-animal',
      question: t('pages.foster.faq.items.chosenAnimal.question'),
      answer: t('pages.foster.faq.items.chosenAnimal.answer'),
    },
  ]

  return (
    <PublicFaqSection
      headingId="acogidas-faq-title"
      title={t('pages.foster.faq.title')}
      description={t('pages.foster.faq.subtitle')}
      items={faqItems}
      tone="canvas"
    />
  )
}
