import type { TranslationKey } from '../i18n'

export const PUBLIC_ROUTES = [
  '/',
  '/voluntariat',
  '/acollides',
  '/socis',
  '/adopcions',
  '/documents',
  '/contacte',
  '/login',
] as const

export const DEV_ROUTES = ['/dev/diagnostics', '/dev/design-system'] as const

export interface PublicNavItem {
  to: string
  labelKey: TranslationKey
  end?: boolean
}

export const PUBLIC_MAIN_NAV_ITEMS: PublicNavItem[] = [
  { to: '/', labelKey: 'navigation.home', end: true },
  { to: '/voluntariat', labelKey: 'navigation.volunteering' },
  { to: '/acollides', labelKey: 'navigation.foster' },
  { to: '/socis', labelKey: 'navigation.membership' },
  { to: '/adopcions', labelKey: 'navigation.adoptions' },
  { to: '/documents', labelKey: 'navigation.documents' },
  { to: '/contacte', labelKey: 'navigation.contact' },
]

export const PRIVATE_AREA_LINK: PublicNavItem = {
  to: '/login',
  labelKey: 'navigation.privateArea',
}

export const PUBLIC_NAV_ITEMS: PublicNavItem[] = [
  ...PUBLIC_MAIN_NAV_ITEMS,
  PRIVATE_AREA_LINK,
]

export const DEV_ROUTE_TITLES: Record<string, string> = {
  '/dev/diagnostics': 'Diagnòstic DEV · VoluntaCAAD',
  '/dev/design-system': 'Sistema de disseny DEV · VoluntaCAAD',
}
