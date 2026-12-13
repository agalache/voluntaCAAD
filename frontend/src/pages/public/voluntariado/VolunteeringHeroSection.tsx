import { lazy, Suspense, type ReactNode } from 'react'
import { PawIcon, PublicHero } from '../../../components/public'
import { useTranslation } from '../../../i18n'

const VolunteeringHeroPhotoLazy = lazy(() => import('./VolunteeringHeroPhoto'))

export interface VolunteeringHeroSectionProps {
  photoSlot?: ReactNode
}

export function VolunteeringHeroSection({ photoSlot }: VolunteeringHeroSectionProps) {
  const { t } = useTranslation()
  const imageAlt = t('pages.volunteering.hero.imageAlt')

  return (
    <PublicHero
      tone="raspberry"
      headingId="voluntariado-hero-title"
      eyebrow={t('pages.volunteering.hero.eyebrow')}
      eyebrowIcon={<PawIcon width={16} height={16} />}
      titleStart={t('pages.volunteering.hero.titleStart')}
      titleAccent={t('pages.volunteering.hero.titleAccent')}
      stackTitleAccent
      description={t('pages.volunteering.hero.description')}
      primaryAction={{
        label: t('pages.volunteering.hero.primaryCta'),
        to: '#inscripcio',
      }}
      secondaryAction={{
        label: t('pages.volunteering.hero.secondaryCta'),
        to: '#activitats',
      }}
      photoSlot={photoSlot}
      renderMedia={(imageClassName, institutionalFallback) => (
        <Suspense fallback={institutionalFallback}>
          <VolunteeringHeroPhotoLazy
            alt={imageAlt}
            className={imageClassName}
            fallback={institutionalFallback}
          />
        </Suspense>
      )}
    />
  )
}
