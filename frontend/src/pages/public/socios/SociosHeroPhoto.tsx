import type { ReactNode } from 'react'
import heroLunety480 from '../../../assets/images/socios/hero-lunety-480.webp'
import heroLunety768 from '../../../assets/images/socios/hero-lunety-768.webp'
import heroLunety1200 from '../../../assets/images/socios/hero-lunety-1200.webp'
import type { SociosHeroPhotoSources } from './sociosPhotoSources'

export interface SociosHeroPhotoProps {
  alt: string
  className?: string
  fallback?: ReactNode
  sources?: SociosHeroPhotoSources | null
}

const defaultSociosSources: SociosHeroPhotoSources = {
  src480: heroLunety480,
  src768: heroLunety768,
  src1200: heroLunety1200,
}

export function SociosHeroPhoto({
  alt,
  className,
  fallback = null,
  sources = defaultSociosSources,
}: SociosHeroPhotoProps) {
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

export default SociosHeroPhoto
