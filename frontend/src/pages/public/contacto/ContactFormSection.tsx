import { type ReactNode, useState } from 'react'
import { PageSection } from '../../../components/layout'
import {
  Alert,
  Button,
  Checkbox,
  FormField,
  Input,
  Select,
  Textarea,
} from '../../../components/ui'
import { useTranslation } from '../../../i18n'
import styles from './ContactFormSection.module.css'

const MAX_NAME_LENGTH = 100
const MAX_EMAIL_LENGTH = 254
const MAX_MESSAGE_LENGTH = 3000

export interface ContactFormSectionProps {
  channelsSlot?: ReactNode
}

export function ContactFormSection({ channelsSlot }: ContactFormSectionProps) {
  const { t } = useTranslation()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState('')
  const [privacyAccepted, setPrivacyAccepted] = useState(false)

  const layoutClass = channelsSlot ? styles.twoColumns : styles.singleColumn

  const reasonOptions = [
    { value: 'volunteering', label: t('pages.contact.form.reasons.volunteering') },
    { value: 'membership', label: t('pages.contact.form.reasons.membership') },
    { value: 'foster', label: t('pages.contact.form.reasons.foster') },
    { value: 'adoptions', label: t('pages.contact.form.reasons.adoptions') },
    { value: 'other', label: t('pages.contact.form.reasons.other') },
  ]

  return (
    <PageSection
      background="surface"
      spacing="compact"
      aria-labelledby="contact-form-title"
    >
      <div className={layoutClass}>
        <div className={styles.formColumn}>
          <h2 id="contact-form-title" className={styles.sectionTitle}>
            {t('pages.contact.form.title')}
          </h2>

          <Alert variant="info" title={t('pages.contact.form.pendingNoticeTitle')}>
            {t('pages.contact.form.pendingNoticeDescription')}
          </Alert>

          <form
            className={styles.form}
            onSubmit={(event) => {
              event.preventDefault()
            }}
            noValidate
          >
            <FormField
              id="contact-name"
              label={t('pages.contact.form.nameLabel')}
              required
            >
              <Input
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                maxLength={MAX_NAME_LENGTH}
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={t('pages.contact.form.namePlaceholder')}
              />
            </FormField>

            <FormField
              id="contact-email"
              label={t('pages.contact.form.emailLabel')}
              required
            >
              <Input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={MAX_EMAIL_LENGTH}
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder={t('pages.contact.form.emailPlaceholder')}
              />
            </FormField>

            <FormField
              id="contact-reason"
              label={t('pages.contact.form.reasonLabel')}
              required
            >
              <Select
                id="contact-reason"
                name="reason"
                required
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder={t('pages.contact.form.reasonPlaceholder')}
                options={reasonOptions}
              />
            </FormField>

            <div className={styles.messageGroup}>
              <FormField
                id="contact-message"
                label={t('pages.contact.form.messageLabel')}
                required
              >
                <Textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  maxLength={MAX_MESSAGE_LENGTH}
                  required
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder={t('pages.contact.form.messagePlaceholder')}
                />
              </FormField>
              <p className={styles.counter} aria-live="polite">
                {t('pages.contact.form.messageCounter', {
                  count: message.length,
                  max: MAX_MESSAGE_LENGTH,
                })}
              </p>
            </div>

            <div className={styles.privacyBox}>
              <p className={styles.privacyNote}>{t('pages.contact.form.privacyNotice')}</p>
              <Checkbox
                id="contact-privacy"
                name="privacy"
                checked={privacyAccepted}
                onChange={(event) => setPrivacyAccepted(event.target.checked)}
                label={t('pages.contact.form.privacyCheckbox')}
              />
            </div>

            <div className={styles.submitRow}>
              <Button type="submit" variant="accentPrimary" size="md" disabled>
                {t('pages.contact.form.submitCta')}
              </Button>
            </div>
          </form>
        </div>

        {channelsSlot ? <div>{channelsSlot}</div> : null}
      </div>
    </PageSection>
  )
}
