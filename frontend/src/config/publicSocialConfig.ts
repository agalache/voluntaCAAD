export type PublicSocialPlatform = 'instagram' | 'facebook' | 'whatsapp'

export interface PublicSocialChannelsConfig {
  instagram?: string | null
  facebook?: string | null
  whatsapp?: string | null
}

/**
 * Configuración pública centralizada de canales sociales oficiales (FOOT-011),
 * reutilizable en el footer y en la futura página de Contacto (/contacte).
 * Cualquier canal sin URL configurada se oculta automáticamente.
 */
export const PUBLIC_SOCIAL_CHANNELS: PublicSocialChannelsConfig = {
  instagram: 'https://instagram.com/voluntacaad/',
  facebook: 'https://www.facebook.com/voluntacaadpenedesgarraf',
  whatsapp: 'https://wa.me/34623737360',
}

export const PUBLIC_CONTACT_EMAIL = 'voluntacaad.penedes@gmail.com'
export const PUBLIC_WHATSAPP_DISPLAY = '623 737 360'
