import { PUBLIC_CONTACT_EMAIL } from '../../../config/publicSocialConfig'
import { SOCIOS_PAGE_CONFIG, type SociosPageConfig } from '../socios/sociosConfig'

export interface NextTrainingConfig {
  /** Fecha civil en formato ISO (YYYY-MM-DD), o null cuando está pendiente de confirmar */
  dateIso: string | null
  /** Hora local opcional de inicio (HH:mm en 24h) */
  startTime?: string | null
  /** Hora local opcional de fin (HH:mm en 24h) */
  endTime?: string | null
  /** Lugar habitual de la formación */
  location: string
}

export interface ShiftTimeRange {
  startTime: string
  endTime: string
}

export interface VolunteeringScheduleRowConfig {
  id: 'morning' | 'afternoon'
  dogs: ShiftTimeRange
  cats: ShiftTimeRange
}

export interface VoluntariadoPageConfig {
  signupFormUrl: string
  contactEmail: string
  gppInfoPath: string
  annualFeeEuros: number
  bankTransfer: SociosPageConfig['bankTransfer']
  nextTraining: NextTrainingConfig
  schedules: readonly VolunteeringScheduleRowConfig[]
}

export const VOLUNTARIADO_PAGE_CONFIG: VoluntariadoPageConfig = {
  signupFormUrl:
    'https://docs.google.com/forms/d/e/1FAIpQLScjwgqCdJOsATkWel2OWlztHB-KTbmdqMm0HmL0KzhyP38tEw/viewform',
  contactEmail: PUBLIC_CONTACT_EMAIL,
  gppInfoPath: '/contacte',
  annualFeeEuros: SOCIOS_PAGE_CONFIG.annualFeeEuros,
  bankTransfer: SOCIOS_PAGE_CONFIG.bankTransfer,
  nextTraining: {
    dateIso: null,
    startTime: null,
    endTime: null,
    location: 'CAAD Penedès-Garraf',
  },
  schedules: [
    {
      id: 'morning',
      dogs: { startTime: '08:00', endTime: '12:00' },
      cats: { startTime: '08:00', endTime: '12:00' },
    },
    {
      id: 'afternoon',
      dogs: { startTime: '15:00', endTime: '18:00' },
      cats: { startTime: '12:00', endTime: '18:00' },
    },
  ],
}
