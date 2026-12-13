import type { ReactNode } from 'react'
import gppMelow480 from '../../../assets/images/voluntariado/gpp-melow-480.webp'
import gppMelow768 from '../../../assets/images/voluntariado/gpp-melow-768.webp'
import type { VoluntariadoGppPhotoSources } from './voluntariadoPhotoSources'

export interface VolunteeringGppPhotoProps {
  alt: string
  className?: string
  fallback?: ReactNode
  sources?: VoluntariadoGppPhotoSources | null
}

const defaultGppSources: VoluntariadoGppPhotoSources = {
  src480: gppMelow480,
  src768: gppMelow768,
}

export function VolunteeringGppPhoto({
  alt,
  className,
  fallback = null,
  sources = defaultGppSources,
}: VolunteeringGppPhotoProps) {
  if (!sources) {
    return <>{fallback}</>
  }

  return (
    <img
      src={sources.src768}
      srcSet={`${sources.src480} 480w, ${sources.src768} 768w`}
      sizes="(max-width: 47.99rem) calc(100vw - 2rem), (max-width: 75rem) calc(48vw - 2.5rem), 33rem"
      width={768}
      height={576}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
    />
  )
}

export default VolunteeringGppPhoto
