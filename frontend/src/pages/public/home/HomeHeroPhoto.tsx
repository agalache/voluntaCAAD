import type { ReactNode } from 'react'
import heroRubi480 from '../../../assets/images/home/hero-rubi-480.webp'
import heroRubi768 from '../../../assets/images/home/hero-rubi-768.webp'
import heroRubi1200 from '../../../assets/images/home/hero-rubi-1200.webp'
import type { HeroPhotoSources } from './heroPhotoSources'

export interface HomeHeroPhotoProps {
  alt: string
  className?: string
  fallback?: ReactNode
  sources?: HeroPhotoSources | null
}

const defaultHeroSources: HeroPhotoSources = {
  src480: heroRubi480,
  src768: heroRubi768,
  src1200: heroRubi1200,
}

export function HomeHeroPhoto({
  alt,
  className,
  fallback = null,
  sources = defaultHeroSources,
}: HomeHeroPhotoProps) {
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

export default HomeHeroPhoto
