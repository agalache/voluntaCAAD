import type { TranslationKey } from '../../../i18n'

export interface DropoffPointConfig {
  id: 'caad' | 'baixMar'
  nameKey: TranslationKey
  locationKey?: TranslationKey
  mapsUrl: string
}

export interface SociosPageConfig {
  /** Cuota anual pública provisional (en euros y céntimos) hasta conectar con membership_fees */
  annualFeeEuros: number
  annualFeeCents: number
  /** Enlaces oficiales a Google Forms cuando estén disponibles; si son null, redirigen a /contacte */
  signupFormUrl: string | null
  renewalFormUrl: string | null
  bankTransfer: {
    accountHolder: string
    ibanDisplay: string
    ibanRaw: string
  }
  platforms: {
    teamingUrl: string
    teamingMonthlyEuros: number
    contribeeUrl: string
    contribeeMonthlyEuros: number
  }
  dropoffPoints: readonly DropoffPointConfig[]
}

export const SOCIOS_PAGE_CONFIG: SociosPageConfig = {
  annualFeeEuros: 20,
  annualFeeCents: 2000,
  signupFormUrl: null,
  renewalFormUrl: null,
  bankTransfer: {
    accountHolder: 'VoluntaCAAD',
    ibanDisplay: 'ES62 2100 0466 1201 0091 9496',
    ibanRaw: 'ES6221000466120100919496',
  },
  platforms: {
    teamingUrl: 'https://www.teaming.net/voluntaris-voluntacaad',
    teamingMonthlyEuros: 1,
    contribeeUrl: 'https://contribee.com/voluntacaad',
    contribeeMonthlyEuros: 5,
  },
  dropoffPoints: [
    {
      id: 'caad',
      nameKey: 'pages.membership.materials.dropoff.caad.name',
      locationKey: 'pages.membership.materials.dropoff.caad.location',
      mapsUrl: 'https://maps.app.goo.gl/umJDmPTZvy7ctBAp8',
    },
    {
      id: 'baixMar',
      nameKey: 'pages.membership.materials.dropoff.baixMar.name',
      locationKey: 'pages.membership.materials.dropoff.baixMar.location',
      mapsUrl: 'https://maps.app.goo.gl/z9hog5vsfBGFEgbE7',
    },
  ],
}
