import type { ReactNode } from 'react'
import heroAdopciones480 from '../../../assets/images/adopciones/hero-adopciones-480.webp'
import heroAdopciones768 from '../../../assets/images/adopciones/hero-adopciones-768.webp'
import heroAdopciones1200 from '../../../assets/images/adopciones/hero-adopciones-1200.webp'
import type { AdopcionesHeroPhotoSources } from './adopcionesPhotoSources'

export interface AdoptionsHeroPhotoProps {
  alt: string
  className?: string
  fallback?: ReactNode
  sources?: AdopcionesHeroPhotoSources | null
}

const defaultAdopcionesSources: AdopcionesHeroPhotoSources = {
  src480: heroAdopciones480,
  src768: heroAdopciones768,
  src1200: heroAdopciones1200,
}

export function AdoptionsHeroPhoto({
  alt,
  className,
  fallback = null,
  sources = defaultAdopcionesSources,
}: AdoptionsHeroPhotoProps) {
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

export default AdoptionsHeroPhoto
