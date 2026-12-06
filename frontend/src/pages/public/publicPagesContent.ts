import type { TranslationKey } from '../../i18n'

export interface ProvisionalPageContent {
  route: string
  titleKey: TranslationKey
  descriptionKey: TranslationKey
  statusLabelKey: TranslationKey
  bodyKey: TranslationKey
}

export const PUBLIC_PAGES_CONTENT = {
  home: {
    route: '/',
    titleKey: 'navigation.home',
    descriptionKey: 'pages.home.description',
    statusLabelKey: 'pages.provisional.statusLabel',
    bodyKey: 'pages.home.body',
  },
  volunteering: {
    route: '/voluntariat',
    titleKey: 'navigation.volunteering',
    descriptionKey: 'pages.volunteering.description',
    statusLabelKey: 'pages.provisional.statusLabel',
    bodyKey: 'pages.volunteering.body',
  },
  foster: {
    route: '/acollides',
    titleKey: 'navigation.foster',
    descriptionKey: 'pages.foster.description',
    statusLabelKey: 'pages.provisional.statusLabel',
    bodyKey: 'pages.foster.body',
  },
  membership: {
    route: '/socis',
    titleKey: 'navigation.membership',
    descriptionKey: 'pages.membership.description',
    statusLabelKey: 'pages.provisional.statusLabel',
    bodyKey: 'pages.membership.body',
  },
  adoptions: {
    route: '/adopcions',
    titleKey: 'navigation.adoptions',
    descriptionKey: 'pages.adoptions.description',
    statusLabelKey: 'pages.provisional.statusLabel',
    bodyKey: 'pages.adoptions.body',
  },
  documents: {
    route: '/documents',
    titleKey: 'navigation.documents',
    descriptionKey: 'pages.documents.description',
    statusLabelKey: 'pages.provisional.statusLabel',
    bodyKey: 'pages.documents.body',
  },
  contact: {
    route: '/contacte',
    titleKey: 'navigation.contact',
    descriptionKey: 'pages.contact.description',
    statusLabelKey: 'pages.provisional.statusLabel',
    bodyKey: 'pages.contact.body',
  },
  login: {
    route: '/login',
    titleKey: 'navigation.privateArea',
    descriptionKey: 'auth.login.description',
    statusLabelKey: 'pages.provisional.statusLabel',
    bodyKey: 'auth.login.body',
  },
} satisfies Record<string, ProvisionalPageContent>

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
