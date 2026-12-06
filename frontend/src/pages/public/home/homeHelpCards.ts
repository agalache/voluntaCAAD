import type { ComponentType } from 'react'
import { PUBLIC_ROUTES } from '../../../app/routePaths'
import {
  CollaborationIcon,
  HeartIcon,
  HomeIcon,
  PawIcon,
  type PublicCardAccent,
  type PublicIconProps,
} from '../../../components/public'
import type { TranslationKey } from '../../../i18n'

export type HomeHelpCardId = 'volunteering' | 'foster' | 'membership' | 'adoptions'

export type PublicRoutePath = (typeof PUBLIC_ROUTES)[number]

export interface HomeHelpCardConfig {
  id: HomeHelpCardId
  titleKey: TranslationKey
  descriptionKey: TranslationKey
  to: PublicRoutePath
  icon: ComponentType<PublicIconProps>
  accent: PublicCardAccent
}

export const HOME_HELP_CARDS: readonly HomeHelpCardConfig[] = [
  {
    id: 'volunteering',
    titleKey: 'navigation.volunteering',
    descriptionKey: 'pages.home.help.cards.volunteering.description',
    to: '/voluntariat',
    icon: PawIcon,
    accent: 'raspberry',
  },
  {
    id: 'foster',
    titleKey: 'pages.home.help.cards.foster.title',
    descriptionKey: 'pages.home.help.cards.foster.description',
    to: '/acollides',
    icon: HomeIcon,
    accent: 'sage',
  },
  {
    id: 'membership',
    titleKey: 'pages.home.help.cards.membership.title',
    descriptionKey: 'pages.home.help.cards.membership.description',
    to: '/socis',
    icon: CollaborationIcon,
    accent: 'amber',
  },
  {
    id: 'adoptions',
    titleKey: 'navigation.adoptions',
    descriptionKey: 'pages.home.help.cards.adoptions.description',
    to: '/adopcions',
    icon: HeartIcon,
    accent: 'blue',
  },
] as const
