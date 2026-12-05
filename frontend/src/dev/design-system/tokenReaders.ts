/**
 * Lee el valor computado real de un design token CSS en :root.
 * En SSR (sin document) devuelve la referencia var(--token) para no inventar valores.
 */
export function readCssToken(tokenName: string): string {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return `var(${tokenName})`
  }
  const value = window
    .getComputedStyle(document.documentElement)
    .getPropertyValue(tokenName)
    .trim()
  return value || `var(${tokenName})`
}

function parseColorToRgb(colorValue: string): [number, number, number] | null {
  if (typeof document === 'undefined') {
    return null
  }

  const probe = document.createElement('span')
  probe.style.color = colorValue
  document.body.appendChild(probe)
  const resolved = window.getComputedStyle(probe).color
  document.body.removeChild(probe)

  const match = resolved.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i)
  if (!match) {
    return null
  }
  return [Number(match[1]), Number(match[2]), Number(match[3])]
}

function channelLuminance(channel: number): number {
  const srgb = channel / 255
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  return 0.2126 * channelLuminance(r) + 0.7152 * channelLuminance(g) + 0.0722 * channelLuminance(b)
}

/**
 * Calcula el ratio numérico de contraste WCAG real entre dos tokens CSS en el navegador.
 * Devuelve null si no hay entorno DOM disponible.
 */
export function computeTokenContrastRatio(fgToken: string, bgToken: string): number | null {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return null
  }
  const fgRgb = parseColorToRgb(readCssToken(fgToken))
  const bgRgb = parseColorToRgb(readCssToken(bgToken))
  if (!fgRgb || !bgRgb) {
    return null
  }
  const l1 = relativeLuminance(fgRgb)
  const l2 = relativeLuminance(bgRgb)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

/**
 * Formatea la relación de contraste WCAG real entre dos tokens CSS en el navegador.
 * Devuelve null si no hay entorno DOM disponible.
 */
export function computeTokenContrast(fgToken: string, bgToken: string): string | null {
  const ratio = computeTokenContrastRatio(fgToken, bgToken)
  return ratio === null ? null : `${ratio.toFixed(2)}:1`
}
