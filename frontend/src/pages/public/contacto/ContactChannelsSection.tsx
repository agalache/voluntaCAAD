import { PageSection } from '../../../components/layout'
import { ExternalLinkIcon, MailIcon, WhatsAppIcon } from '../../../components/public'
import { SectionHeading } from '../../../components/ui'
import cardStyles from '../../../components/ui/Card/Card.module.css'
import {
  PUBLIC_CONTACT_EMAIL,
  PUBLIC_SOCIAL_CHANNELS,
  PUBLIC_WHATSAPP_DISPLAY,
} from '../../../config/publicSocialConfig'
import { useTranslation } from '../../../i18n'
import styles from './ContactChannelsSection.module.css'

export function ContactChannelsSection() {
  const { t } = useTranslation()
  const whatsappUrl =
    typeof PUBLIC_SOCIAL_CHANNELS.whatsapp === 'string'
      ? PUBLIC_SOCIAL_CHANNELS.whatsapp.trim()
      : ''

  return (
    <PageSection
      background="surface"
      spacing="compact"
      aria-labelledby="contact-channels-title"
    >
      <div className={styles.sectionContent}>
        <SectionHeading
          id="contact-channels-title"
          level={2}
          align="center"
          title={t('pages.contact.channels.title')}
          className={styles.sectionHeading}
        />

        <div className={styles.cardsGrid}>
          <article
            className={[
              cardStyles.card,
              cardStyles.sm,
              styles.channelCard,
              styles.cardRaspberry,
            ].join(' ')}
          >
            <span
              className={[styles.iconCircle, styles.iconRaspberry].join(' ')}
              aria-hidden="true"
            >
              <MailIcon width={22} height={22} />
            </span>
            <h3 className={styles.cardTitle}>{t('pages.contact.channels.email.title')}</h3>
            <p className={styles.cardValue}>{PUBLIC_CONTACT_EMAIL}</p>
            <a href={`mailto:${PUBLIC_CONTACT_EMAIL}`} className={styles.cardLinkRaspberry}>
              <span>{t('pages.contact.channels.email.cta')}</span>
            </a>
          </article>

          {whatsappUrl.length > 0 ? (
            <article
              className={[
                cardStyles.card,
                cardStyles.sm,
                styles.channelCard,
                styles.cardSage,
              ].join(' ')}
            >
              <span
                className={[styles.iconCircle, styles.iconSage].join(' ')}
                aria-hidden="true"
              >
                <WhatsAppIcon width={22} height={22} />
              </span>
              <h3 className={styles.cardTitle}>
                {t('pages.contact.channels.whatsapp.title')}
              </h3>
              <p className={styles.cardValue}>{PUBLIC_WHATSAPP_DISPLAY}</p>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.cardLinkSage}
              >
                <span>{t('pages.contact.channels.whatsapp.cta')}</span>
                <ExternalLinkIcon width={16} height={16} />
              </a>
            </article>
          ) : null}
        </div>
      </div>
    </PageSection>
  )
}
