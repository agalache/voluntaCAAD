import type { ReactNode } from 'react'
import { type HeroPhotoSources, resolveHeroPhotoSources } from './heroPhotoSources'

export interface HomeHeroPhotoProps {
  alt: string
  className?: string
  fallback?: ReactNode
  sources?: HeroPhotoSources | null
}

const localDevHeroAssets = import.meta.glob<string>(
  '../../../assets/images/home/hero-rubi-*.webp',
  { eager: true, import: 'default' },
)

const defaultHeroSources = resolveHeroPhotoSources(localDevHeroAssets)

/**
 * Fotografía principal del Hero (exclusiva de DEV mientras esté pendiente la autorización
 * definitiva de publicación; en clon limpio sin archivos locales muestra `fallback`).
 */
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
