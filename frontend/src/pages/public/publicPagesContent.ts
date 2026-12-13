import type { TranslationKey } from '../../i18n'

export interface ProvisionalPageContent {
  route: string
  titleKey: TranslationKey
  descriptionKey: TranslationKey
  statusLabelKey: TranslationKey
  bodyKey: TranslationKey
}

export const PUBLIC_PAGES_CONTENT = {} satisfies Record<string, ProvisionalPageContent>

export const NOT_FOUND_CONTENT_KEYS = {
  code: '404',
  titleKey: 'notFound.title',
  descriptionKey: 'notFound.description',
  secondaryMessageKey: 'notFound.secondaryMessage',
  primaryActionKey: 'notFound.primaryAction',
  secondaryActionKey: 'notFound.secondaryAction',
} as const satisfies {
  code: string
  titleKey: TranslationKey
  descriptionKey: TranslationKey
  secondaryMessageKey: TranslationKey
  primaryActionKey: TranslationKey
  secondaryActionKey: TranslationKey
}
