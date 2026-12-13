import type { ReactNode } from 'react'
import actividadDifusion480 from '../../../assets/images/voluntariado/actividad-difusion-480.webp'
import actividadDifusion768 from '../../../assets/images/voluntariado/actividad-difusion-768.webp'
import actividadFerias480 from '../../../assets/images/voluntariado/actividad-ferias-480.webp'
import actividadFerias768 from '../../../assets/images/voluntariado/actividad-ferias-768.webp'
import actividadGatos480 from '../../../assets/images/voluntariado/actividad-gatos-480.webp'
import actividadGatos768 from '../../../assets/images/voluntariado/actividad-gatos-768.webp'
import actividadPaseos480 from '../../../assets/images/voluntariado/actividad-paseos-480.webp'
import actividadPaseos768 from '../../../assets/images/voluntariado/actividad-paseos-768.webp'
import type {
  VoluntariadoActivityPhotoId,
  VoluntariadoActivityPhotoSources,
} from './voluntariadoPhotoSources'

export interface VolunteeringActivityPhotoProps {
  activityId: VoluntariadoActivityPhotoId
  alt: string
  className?: string
  fallback?: ReactNode
  sources?: VoluntariadoActivityPhotoSources | null
}

const defaultActivitySourcesById: Record<
  VoluntariadoActivityPhotoId,
  VoluntariadoActivityPhotoSources
> = {
  paseos: { src480: actividadPaseos480, src768: actividadPaseos768 },
  gatos: { src480: actividadGatos480, src768: actividadGatos768 },
  ferias: { src480: actividadFerias480, src768: actividadFerias768 },
  difusion: { src480: actividadDifusion480, src768: actividadDifusion768 },
}

export function VolunteeringActivityPhoto({
  activityId,
  alt,
  className,
  fallback = null,
  sources,
}: VolunteeringActivityPhotoProps) {
  const resolvedSources =
    sources === undefined ? defaultActivitySourcesById[activityId] : sources

  if (!resolvedSources) {
    return <>{fallback}</>
  }

  return (
    <img
      src={resolvedSources.src768}
      srcSet={`${resolvedSources.src480} 480w, ${resolvedSources.src768} 768w`}
      sizes="(max-width: 47.99rem) calc(100vw - 2rem), (max-width: 75rem) calc(50vw - 2.5rem), 34rem"
      width={768}
      height={432}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
    />
  )
}

export default VolunteeringActivityPhoto
