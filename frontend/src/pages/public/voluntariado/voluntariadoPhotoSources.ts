export interface VoluntariadoHeroPhotoSources {
  src480: string
  src768: string
  src1200: string
}

export type VoluntariadoActivityPhotoId = 'paseos' | 'gatos' | 'ferias' | 'difusion'

export interface VoluntariadoActivityPhotoSources {
  src480: string
  src768: string
}

export interface VoluntariadoGppPhotoSources {
  src480: string
  src768: string
}

/**
 * Resuelve los tres anchos responsivos del Hero de /voluntariat (hero-pocho-*.webp).
 * Si los archivos locales ignorados en Git no existen (clon limpio), devuelve `null`
 * para mostrar automáticamente el bloque institucional alternativo.
 */
export function resolveVoluntariadoHeroPhotoSources(
  assetMap: Record<string, string>,
): VoluntariadoHeroPhotoSources | null {
  let src480: string | undefined
  let src768: string | undefined
  let src1200: string | undefined

  for (const [assetPath, resolvedUrl] of Object.entries(assetMap)) {
    if (assetPath.endsWith('/hero-pocho-480.webp')) {
      src480 = resolvedUrl
    } else if (assetPath.endsWith('/hero-pocho-768.webp')) {
      src768 = resolvedUrl
    } else if (assetPath.endsWith('/hero-pocho-1200.webp')) {
      src1200 = resolvedUrl
    }
  }

  if (!src480 || !src768 || !src1200) {
    return null
  }

  return { src480, src768, src1200 }
}

/**
 * Resuelve los dos anchos responsivos 16:9 (480w y 768w) de cada tarjeta de actividad
 * de /voluntariat (actividad-<id>-*.webp). Devuelve `null` si no están presentes localmente.
 */
export function resolveVoluntariadoActivityPhotoSources(
  assetMap: Record<string, string>,
  activityId: VoluntariadoActivityPhotoId,
): VoluntariadoActivityPhotoSources | null {
  let src480: string | undefined
  let src768: string | undefined
  const suffix480 = `/actividad-${activityId}-480.webp`
  const suffix768 = `/actividad-${activityId}-768.webp`

  for (const [assetPath, resolvedUrl] of Object.entries(assetMap)) {
    if (assetPath.endsWith(suffix480)) {
      src480 = resolvedUrl
    } else if (assetPath.endsWith(suffix768)) {
      src768 = resolvedUrl
    }
  }

  if (!src480 || !src768) {
    return null
  }

  return { src480, src768 }
}

/**
 * Resuelve los dos anchos responsivos 4:3 (480w y 768w) de la sección GPP
 * de /voluntariat (gpp-melow-*.webp). Devuelve `null` si no están presentes localmente.
 */
export function resolveVoluntariadoGppPhotoSources(
  assetMap: Record<string, string>,
): VoluntariadoGppPhotoSources | null {
  let src480: string | undefined
  let src768: string | undefined

  for (const [assetPath, resolvedUrl] of Object.entries(assetMap)) {
    if (assetPath.endsWith('/gpp-melow-480.webp')) {
      src480 = resolvedUrl
    } else if (assetPath.endsWith('/gpp-melow-768.webp')) {
      src768 = resolvedUrl
    }
  }

  if (!src480 || !src768) {
    return null
  }

  return { src480, src768 }
}
