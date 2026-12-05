export interface DevToolsParams {
  isDev: boolean
  appEnv?: string
}

/**
 * Determina si las rutas internas de desarrollo (/dev/diagnostics y /dev/design-system)
 * deben registrarse. Solo se habilitan en Vite DEV y entorno development.
 */
export function areDevToolsEnabled({ isDev, appEnv }: DevToolsParams): boolean {
  if (!isDev) {
    return false
  }

  if (appEnv && appEnv !== 'development') {
    return false
  }

  return true
}

/**
 * Detecta la antigua URL provisional `/?view=design-system` para mantener
 * redirección temporal hacia `/dev/design-system` exclusivamente en DEV.
 */
export function isLegacyDesignSystemQuery(search: string): boolean {
  return new URLSearchParams(search).get('view') === 'design-system'
}
