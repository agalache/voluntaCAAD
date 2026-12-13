import { PageSection } from '../../../components/layout'
import {
  ChatHeartIcon,
  CheckIcon,
  CollaborationIcon,
  type PublicIconProps,
  UserIcon,
} from '../../../components/public'
import { SectionHeading } from '../../../components/ui'
import { type TranslationKey, useTranslation } from '../../../i18n'
import styles from './VolunteeringRequirementsSection.module.css'

interface RequirementItemSpec {
  id: 'age' | 'membership' | 'training' | 'commitment'
  icon: (props: PublicIconProps) => React.JSX.Element
  titleKey: TranslationKey
  descriptionKey: TranslationKey
}

const REQUIREMENTS: readonly RequirementItemSpec[] = [
  {
    id: 'age',
    icon: UserIcon,
    titleKey: 'pages.volunteering.requirements.items.age.title',
    descriptionKey: 'pages.volunteering.requirements.items.age.description',
  },
  {
    id: 'membership',
    icon: CollaborationIcon,
    titleKey: 'pages.volunteering.requirements.items.membership.title',
    descriptionKey: 'pages.volunteering.requirements.items.membership.description',
  },
  {
    id: 'training',
    icon: ChatHeartIcon,
    titleKey: 'pages.volunteering.requirements.items.training.title',
    descriptionKey: 'pages.volunteering.requirements.items.training.description',
  },
  {
    id: 'commitment',
    icon: CheckIcon,
    titleKey: 'pages.volunteering.requirements.items.commitment.title',
    descriptionKey: 'pages.volunteering.requirements.items.commitment.description',
  },
]

export function VolunteeringRequirementsSection() {
  const { t } = useTranslation()

  return (
    <PageSection
      background="default"
      spacing="normal"
      className={styles.section}
      aria-labelledby="voluntariado-requirements-title"
    >
      <div className={styles.sectionContent}>
        <SectionHeading
          id="voluntariado-requirements-title"
          level={2}
          align="center"
          title={t('pages.volunteering.requirements.title')}
          className={styles.sectionHeading}
        />

        <ul className={styles.requirementsGrid}>
          {REQUIREMENTS.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.id} className={styles.requirementItem}>
                <span className={styles.iconCircle} aria-hidden="true">
                  <Icon width={26} height={26} />
                </span>
                <div className={styles.itemText}>
                  <h3 className={styles.itemTitle}>{t(item.titleKey)}</h3>
                  <p className={styles.itemDescription}>{t(item.descriptionKey)}</p>
                </div>
              </li>
            )
          })}
        </ul>

        <p className={styles.closing}>
          {t('pages.volunteering.requirements.closing')}
        </p>
      </div>
    </PageSection>
  )
}
