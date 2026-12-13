import type { ReactNode } from 'react'
import heroPocho480 from '../../../assets/images/voluntariado/hero-pocho-480.webp'
import heroPocho768 from '../../../assets/images/voluntariado/hero-pocho-768.webp'
import heroPocho1200 from '../../../assets/images/voluntariado/hero-pocho-1200.webp'
import type { VoluntariadoHeroPhotoSources } from './voluntariadoPhotoSources'

export interface VolunteeringHeroPhotoProps {
  alt: string
  className?: string
  fallback?: ReactNode
  sources?: VoluntariadoHeroPhotoSources | null
}

const defaultVoluntariadoSources: VoluntariadoHeroPhotoSources = {
  src480: heroPocho480,
  src768: heroPocho768,
  src1200: heroPocho1200,
}

export function VolunteeringHeroPhoto({
  alt,
  className,
  fallback = null,
  sources = defaultVoluntariadoSources,
}: VolunteeringHeroPhotoProps) {
  if (!sources) {
    return <>{fallback}</>
  }

  return (
    <img
      src={sources.src768}
      srcSet={`${sources.src480} 480w, ${sources.src768} 768w, ${sources.src1200} 1200w`}
      sizes="(max-width: 47.99rem) calc(100vw - 2rem), (max-width: 71.99rem) 42vw, 30rem"
      width={1200}
      height={900}
      alt={alt}
      decoding="async"
      fetchPriority="high"
      className={className}
    />
  )
}

export default VolunteeringHeroPhoto
