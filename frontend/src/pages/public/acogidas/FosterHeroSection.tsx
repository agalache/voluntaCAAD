import { lazy, Suspense, type ReactNode } from 'react'
import { HomeIcon, PublicHero } from '../../../components/public'
import { useTranslation } from '../../../i18n'

const FosterHeroPhotoLazy = lazy(() => import('./FosterHeroPhoto'))

export interface FosterHeroSectionProps {
  photoSlot?: ReactNode
}

export function FosterHeroSection({ photoSlot }: FosterHeroSectionProps) {
  const { t } = useTranslation()
  const imageAlt = t('pages.foster.hero.imageAlt')

  return (
    <PublicHero
      tone="sage"
      headingId="acogidas-hero-title"
      eyebrow={t('pages.foster.hero.eyebrow')}
      eyebrowIcon={<HomeIcon width={16} height={16} />}
      titleStart={t('pages.foster.hero.titleStart')}
      titleAccent={t('pages.foster.hero.titleAccent')}
      stackTitleAccent
      description={t('pages.foster.hero.description')}
      primaryAction={{
        label: t('pages.foster.hero.primaryCta'),
        to: '#sollicitud',
      }}
      secondaryAction={{
        label: t('pages.foster.hero.secondaryCta'),
        to: '#acollida',
        variant: 'link',
      }}
      photoSlot={photoSlot}
      renderMedia={(imageClassName, institutionalFallback) => (
        <Suspense fallback={institutionalFallback}>
          <FosterHeroPhotoLazy
            alt={imageAlt}
            className={imageClassName}
            fallback={institutionalFallback}
          />
        </Suspense>
      )}
    />
  )
}
