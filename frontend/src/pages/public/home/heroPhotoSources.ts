export interface HeroPhotoSources {
  src480: string
  src768: string
  src1200: string
}

/**
 * Resuelve los tres anchos responsivos del Hero a partir del mapa de recursos locales.
 * Si los archivos locales ignorados en Git no existen (clon limpio), devuelve `null`
 * para mostrar de forma segura el bloque institucional alternativo sin romper build ni dev.
 */
export function resolveHeroPhotoSources(
  assetMap: Record<string, string>,
): HeroPhotoSources | null {
  let src480: string | undefined
  let src768: string | undefined
  let src1200: string | undefined

  for (const [assetPath, resolvedUrl] of Object.entries(assetMap)) {
    if (assetPath.endsWith('/hero-rubi-480.webp')) {
      src480 = resolvedUrl
    } else if (assetPath.endsWith('/hero-rubi-768.webp')) {
      src768 = resolvedUrl
    } else if (assetPath.endsWith('/hero-rubi-1200.webp')) {
      src1200 = resolvedUrl
    }
  }

  if (!src480 || !src768 || !src1200) {
    return null
  }

  return { src480, src768, src1200 }
}
