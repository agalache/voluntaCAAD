export interface DesignSystemViewParams {
  isDev: boolean
  appEnv?: string
  search: string
}

/**
 * Determina si debe mostrarse el catálogo interno de sistema de diseño.
 * Solo se habilita cuando Vite está en modo DEV, el entorno configurado
 * corresponde a desarrollo y la URL solicita `?view=design-system`.
 */
export function isDesignSystemView({
  isDev,
  appEnv,
  search,
}: DesignSystemViewParams): boolean {
  if (!isDev) {
    return false
  }

  if (appEnv && appEnv !== 'development') {
    return false
  }

  return new URLSearchParams(search).get('view') === 'design-system'
}
