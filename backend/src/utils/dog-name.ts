/**
 * Normaliza el nombre de un perro para presentación y almacenamiento uniforme:
 * - Elimina espacios iniciales/finales y colapsa espacios consecutivos.
 * - Convierte cada palabra/segmento a Title Case conservando acentos, diéresis y caracteres especiales (ca/es).
 * - Respeta barras (/), guiones (-), apóstrofos (' / ’), nombres compuestos y alias.
 * - No traduce, no elimina alias ni corrige mediante diccionarios.
 */
export function normalizeDogName(rawName: string): string {
  const collapsed = rawName.trim().replace(/\s+/g, ' ')
  if (!collapsed) {
    return ''
  }

  return collapsed
    .toLocaleLowerCase('ca')
    .replace(/(^|[\s/\-'’])(\p{L})/gu, (_, separator: string, letter: string) => {
      return `${separator}${letter.toLocaleUpperCase('ca')}`
    })
}
