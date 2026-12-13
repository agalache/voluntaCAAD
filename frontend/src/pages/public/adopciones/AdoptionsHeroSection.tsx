import { lazy, Suspense, type ReactNode } from 'react'
import { PawIcon, PublicHero } from '../../../components/public'
import { useTranslation } from '../../../i18n'
import { ADOPCIONES_PAGE_CONFIG } from './adopcionesConfig'

const AdoptionsHeroPhotoLazy = lazy(() => import('./AdoptionsHeroPhoto'))

export interface AdoptionsHeroSectionProps {
  photoSlot?: ReactNode
}

export function AdoptionsHeroSection({ photoSlot }: AdoptionsHeroSectionProps) {
  const { t } = useTranslation()
  const imageAlt = t('pages.adoptions.hero.imageAlt')

  return (
    <PublicHero
      tone="blue"
      headingId="adopciones-hero-title"
      eyebrow={t('pages.adoptions.hero.eyebrow')}
      eyebrowIcon={<PawIcon width={16} height={16} />}
      titleStart={t('pages.adoptions.hero.titleStart')}
      titleAccent={t('pages.adoptions.hero.titleAccent')}
      stackTitleAccent
      description={t('pages.adoptions.hero.description')}
      primaryAction={{
        label: t('pages.adoptions.hero.primaryCta'),
        to: ADOPCIONES_PAGE_CONFIG.animalsCatalogUrl,
        external: true,
      }}
      secondaryAction={{
        label: t('pages.adoptions.hero.secondaryCta'),
        to: '#proces-adopcio',
      }}
      photoSlot={photoSlot}
      renderMedia={(imageClassName, institutionalFallback) => (
        <Suspense fallback={institutionalFallback}>
          <AdoptionsHeroPhotoLazy
            alt={imageAlt}
            className={imageClassName}
            fallback={institutionalFallback}
          />
        </Suspense>
      )}
    />
  )
}
