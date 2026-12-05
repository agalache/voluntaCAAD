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
  label: string
  end?: boolean
}

export const PUBLIC_MAIN_NAV_ITEMS: PublicNavItem[] = [
  { to: '/', label: 'Inici', end: true },
  { to: '/voluntariat', label: 'Voluntariat' },
  { to: '/acollides', label: 'Acollides' },
  { to: '/socis', label: 'Fes-te soci' },
  { to: '/adopcions', label: 'Adopcions' },
  { to: '/documents', label: 'Documents' },
  { to: '/contacte', label: 'Contacte' },
]

export const PRIVATE_AREA_LINK: PublicNavItem = {
  to: '/login',
  label: 'Àrea privada',
}

export const PUBLIC_NAV_ITEMS: PublicNavItem[] = [
  ...PUBLIC_MAIN_NAV_ITEMS,
  PRIVATE_AREA_LINK,
]

export const PUBLIC_ROUTE_TITLES: Record<string, string> = {
  '/': 'VoluntaCAAD',
  '/voluntariat': 'Voluntariat · VoluntaCAAD',
  '/acollides': 'Acollides · VoluntaCAAD',
  '/socis': 'Fes-te soci · VoluntaCAAD',
  '/adopcions': 'Adopcions · VoluntaCAAD',
  '/documents': 'Documents · VoluntaCAAD',
  '/contacte': 'Contacte · VoluntaCAAD',
  '/login': 'Àrea privada · VoluntaCAAD',
}

export const DEV_ROUTE_TITLES: Record<string, string> = {
  '/dev/diagnostics': 'Diagnòstic DEV · VoluntaCAAD',
  '/dev/design-system': 'Sistema de disseny DEV · VoluntaCAAD',
}

export const NOT_FOUND_PAGE_TITLE = 'Pàgina no trobada · VoluntaCAAD'
