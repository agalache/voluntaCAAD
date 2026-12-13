export interface AcogidasHeroPhotoSources {
  src480: string
  src768: string
  src1200: string
}

/**
 * Resuelve los tres anchos responsivos del Hero de /acollides (hero-acogidas-*.webp).
 * Si los archivos locales ignorados en Git no existen (clon limpio), devuelve `null`
 * para mostrar automáticamente el bloque institucional alternativo.
 */
export function resolveAcogidasHeroPhotoSources(
  assetMap: Record<string, string>,
): AcogidasHeroPhotoSources | null {
  let src480: string | undefined
  let src768: string | undefined
  let src1200: string | undefined

  for (const [assetPath, resolvedUrl] of Object.entries(assetMap)) {
    if (assetPath.endsWith('/hero-acogidas-480.webp')) {
      src480 = resolvedUrl
    } else if (assetPath.endsWith('/hero-acogidas-768.webp')) {
      src768 = resolvedUrl
    } else if (assetPath.endsWith('/hero-acogidas-1200.webp')) {
      src1200 = resolvedUrl
    }
  }

  if (!src480 || !src768 || !src1200) {
    return null
  }

  return { src480, src768, src1200 }
}
