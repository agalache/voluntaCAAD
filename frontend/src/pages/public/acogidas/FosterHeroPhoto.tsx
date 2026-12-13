import type { ReactNode } from 'react'
import heroAcogidas480 from '../../../assets/images/acogidas/hero-acogidas-480.webp'
import heroAcogidas768 from '../../../assets/images/acogidas/hero-acogidas-768.webp'
import heroAcogidas1200 from '../../../assets/images/acogidas/hero-acogidas-1200.webp'
import type { AcogidasHeroPhotoSources } from './acogidasPhotoSources'

export interface FosterHeroPhotoProps {
  alt: string
  className?: string
  fallback?: ReactNode
  sources?: AcogidasHeroPhotoSources | null
}

const defaultAcogidasSources: AcogidasHeroPhotoSources = {
  src480: heroAcogidas480,
  src768: heroAcogidas768,
  src1200: heroAcogidas1200,
}

export function FosterHeroPhoto({
  alt,
  className,
  fallback = null,
  sources = defaultAcogidasSources,
}: FosterHeroPhotoProps) {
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

export default FosterHeroPhoto
