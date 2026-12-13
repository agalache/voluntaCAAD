import { PageSection } from '../../../components/layout'
import { FacebookIcon, InstagramIcon } from '../../../components/public'
import { SectionHeading } from '../../../components/ui'
import { PUBLIC_SOCIAL_CHANNELS } from '../../../config/publicSocialConfig'
import { useTranslation } from '../../../i18n'
import styles from './ContactSocialSection.module.css'

export function ContactSocialSection() {
  const { t } = useTranslation()
  const instagramUrl =
    typeof PUBLIC_SOCIAL_CHANNELS.instagram === 'string'
      ? PUBLIC_SOCIAL_CHANNELS.instagram.trim()
      : ''
  const facebookUrl =
    typeof PUBLIC_SOCIAL_CHANNELS.facebook === 'string'
      ? PUBLIC_SOCIAL_CHANNELS.facebook.trim()
      : ''

  if (instagramUrl.length === 0 && facebookUrl.length === 0) {
    return null
  }

  return (
    <PageSection
      background="default"
      spacing="compact"
      aria-labelledby="contact-social-title"
    >
      <div className={styles.sectionContent}>
        <SectionHeading
          id="contact-social-title"
          level={2}
          align="center"
          title={t('pages.contact.social.title')}
          description={t('pages.contact.social.subtitle')}
          className={styles.sectionHeading}
        />

        <ul className={styles.socialList}>
          {instagramUrl.length > 0 ? (
            <li>
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('footer.social.instagram')}
                className={styles.socialLink}
              >
                <span className={styles.socialCircle} aria-hidden="true">
                  <InstagramIcon width={22} height={22} />
                </span>
                <span className={styles.socialName}>
                  {t('pages.contact.social.instagramName')}
                </span>
              </a>
            </li>
          ) : null}

          {facebookUrl.length > 0 ? (
            <li>
              <a
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t('footer.social.facebook')}
                className={styles.socialLink}
              >
                <span className={styles.socialCircle} aria-hidden="true">
                  <FacebookIcon width={22} height={22} />
                </span>
                <span className={styles.socialName}>
                  {t('pages.contact.social.facebookName')}
                </span>
              </a>
            </li>
          ) : null}
        </ul>
      </div>
    </PageSection>
  )
}
