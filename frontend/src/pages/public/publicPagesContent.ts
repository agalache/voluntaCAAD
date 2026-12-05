export interface ProvisionalPageContent {
  route: string
  title: string
  description: string
  statusLabel: string
  body: string
}

export const PUBLIC_PAGES_CONTENT = {
  home: {
    route: '/',
    title: 'Inici',
    description: 'Pàgina principal pública provisional de VoluntaCAAD.',
    statusLabel: 'Ruta pública activa',
    body: 'Aquesta pantalla substitueix el diagnòstic tècnic a l’arrel de l’aplicació. El disseny i el contingut definitiu de portada es desenvoluparan a les següents tasques de la Fase 5.',
  },
  volunteering: {
    route: '/voluntariat',
    title: 'Voluntariat',
    description: 'Secció provisional d’informació sobre voluntariat.',
    statusLabel: 'Ruta pública activa',
    body: 'Espai reservat per explicar com col·laborar com a persona voluntària en futures tasques.',
  },
  foster: {
    route: '/acollides',
    title: 'Acollides',
    description: 'Secció provisional sobre cases d’acollida.',
    statusLabel: 'Ruta pública activa',
    body: 'Espai reservat per a la informació general sobre acollides temporals.',
  },
  membership: {
    route: '/socis',
    title: 'Fes-te soci',
    description: 'Secció provisional per a persones sòcies i col·laboracions.',
    statusLabel: 'Ruta pública activa',
    body: 'Espai reservat per a informació sobre altes de socis i modalitats de suport.',
  },
  adoptions: {
    route: '/adopcions',
    title: 'Adopcions',
    description: 'Secció provisional sobre el procés d’adopció.',
    statusLabel: 'Ruta pública activa',
    body: 'Espai reservat per a informació general sobre adopcions responsables.',
  },
  documents: {
    route: '/documents',
    title: 'Documents',
    description: 'Secció provisional de documentació pública.',
    statusLabel: 'Ruta pública activa',
    body: 'Espai reservat per a formularis i documents públics descarregables.',
  },
  contact: {
    route: '/contacte',
    title: 'Contacte',
    description: 'Secció provisional de contacte públic.',
    statusLabel: 'Ruta pública activa',
    body: 'Espai reservat per a les vies de contacte de la plataforma.',
  },
  login: {
    route: '/login',
    title: 'Àrea privada',
    description: 'Accés provisional a l’àrea privada de VoluntaCAAD.',
    statusLabel: 'Ruta pública activa',
    body: 'Espai reservat per a la futura autenticació real amb Google OAuth en fases posteriors.',
  },
} satisfies Record<string, ProvisionalPageContent>

export interface NotFoundPageContent {
  code: string
  title: string
  description: string
  secondaryMessage: string
  primaryActionLabel: string
  secondaryActionLabel: string
}

export const NOT_FOUND_CONTENT: NotFoundPageContent = {
  code: '404',
  title: 'No hem trobat aquesta pàgina',
  description:
    "És possible que l'enllaç sigui incorrecte o que la pàgina ja no estigui disponible.",
  secondaryMessage: 'Però encara hi ha moltes maneres de col·laborar amb nosaltres!',
  primaryActionLabel: "Tornar a l'inici",
  secondaryActionLabel: 'Contacta amb nosaltres',
}
