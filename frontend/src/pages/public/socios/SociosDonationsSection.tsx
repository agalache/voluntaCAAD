import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageSection } from '../../../components/layout'
import {
  BankTransferIcon,
  CheckIcon,
  ChevronDownIcon,
  CollaborationIcon,
  CopyIcon,
  ExternalLinkIcon,
  HeartIcon,
} from '../../../components/public'
import { Button, SectionHeading } from '../../../components/ui'
import buttonStyles from '../../../components/ui/Button/Button.module.css'
import cardStyles from '../../../components/ui/Card/Card.module.css'
import { formatNumber, useTranslation } from '../../../i18n'
import { SOCIOS_PAGE_CONFIG } from './sociosConfig'
import styles from './SociosDonationsSection.module.css'

type CopyState = 'idle' | 'copied' | 'error'

export function SociosDonationsSection() {
  const { t, language } = useTranslation()
  const [copyState, setCopyState] = useState<CopyState>('idle')
  const resetTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current)
      }
    }
  }, [])

  const handleCopyIban = async () => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current)
      resetTimerRef.current = null
    }

    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error('Clipboard API unavailable')
      }
      await navigator.clipboard.writeText(SOCIOS_PAGE_CONFIG.bankTransfer.ibanDisplay)
      setCopyState('copied')
      resetTimerRef.current = window.setTimeout(() => {
        setCopyState('idle')
        resetTimerRef.current = null
      }, 4000)
    } catch {
      setCopyState('error')
    }
  }

  const cardClasses = [
    cardStyles.card,
    cardStyles.default,
    cardStyles.sm,
    styles.donationCard,
  ].join(' ')

  const cardCtaClasses = [
    buttonStyles.button,
    buttonStyles.accentSage,
    buttonStyles.md,
    styles.fullAction,
  ].join(' ')

  const teamingAmount = `${formatNumber(SOCIOS_PAGE_CONFIG.platforms.teamingMonthlyEuros, language)} €`
  const contribeeAmount = `${formatNumber(SOCIOS_PAGE_CONFIG.platforms.contribeeMonthlyEuros, language)} €`

  return (
    <PageSection
      id="donacions"
      background="default"
      spacing="compact"
      className={styles.section}
      aria-labelledby="socios-donations-title"
    >
      <div className={styles.sectionContent}>
        <SectionHeading
          id="socios-donations-title"
          level={2}
          align="center"
          title={t('pages.membership.donations.title')}
          description={t('pages.membership.donations.description')}
          className={styles.sectionHeading}
        />

        <div className={styles.grid}>
          <article className={cardClasses}>
            <span className={styles.iconBox} aria-hidden="true">
              <BankTransferIcon width={20} height={20} />
            </span>

            <h3 className={styles.cardTitle}>
              {t('pages.membership.donations.transfer.title')}
            </h3>

            <div className={styles.highlightBlock}>
              <p className={styles.highlightValue}>
                {t('pages.membership.donations.transfer.highlight')}
              </p>
              <p className={styles.highlightSubtitle}>
                {t('pages.membership.donations.transfer.subtitle')}
              </p>
            </div>

            <p className={styles.cardDescription}>
              {t('pages.membership.donations.transfer.description')}
            </p>

            <div className={styles.cardFooter}>
              <Link to="#dades-bancaries" className={cardCtaClasses}>
                <span>{t('pages.membership.donations.transfer.cta')}</span>
                <ChevronDownIcon width={18} height={18} />
              </Link>
            </div>
          </article>

          <article className={cardClasses}>
            <span className={styles.iconBox} aria-hidden="true">
              <HeartIcon width={20} height={20} />
            </span>

            <h3 className={styles.cardTitle}>
              {t('pages.membership.donations.teaming.title')}
            </h3>

            <div className={styles.highlightBlock}>
              <p className={styles.highlightValue}>
                {t('pages.membership.donations.teaming.highlight', {
                  amount: teamingAmount,
                })}
              </p>
              <p className={styles.highlightSubtitle}>
                {t('pages.membership.donations.teaming.subtitle')}
              </p>
            </div>

            <p className={styles.cardDescription}>
              {t('pages.membership.donations.teaming.description')}
            </p>

            <div className={styles.cardFooter}>
              <a
                href={SOCIOS_PAGE_CONFIG.platforms.teamingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cardCtaClasses}
              >
                <span>{t('pages.membership.donations.teaming.cta')}</span>
                <ExternalLinkIcon width={18} height={18} />
              </a>
            </div>
          </article>

          <article className={cardClasses}>
            <span className={styles.iconBox} aria-hidden="true">
              <CollaborationIcon width={20} height={20} />
            </span>

            <h3 className={styles.cardTitle}>
              {t('pages.membership.donations.contribee.title')}
            </h3>

            <div className={styles.highlightBlock}>
              <p className={styles.highlightValue}>
                {t('pages.membership.donations.contribee.highlight', {
                  amount: contribeeAmount,
                })}
              </p>
              <p className={styles.highlightSubtitle}>
                {t('pages.membership.donations.contribee.subtitle')}
              </p>
            </div>

            <p className={styles.cardDescription}>
              {t('pages.membership.donations.contribee.description')}
            </p>

            <div className={styles.cardFooter}>
              <a
                href={SOCIOS_PAGE_CONFIG.platforms.contribeeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cardCtaClasses}
              >
                <span>{t('pages.membership.donations.contribee.cta')}</span>
                <ExternalLinkIcon width={18} height={18} />
              </a>
            </div>
          </article>
        </div>

        <div id="dades-bancaries" className={styles.bankSection}>
          <div
            className={[
              cardStyles.card,
              cardStyles.default,
              styles.bankPanel,
            ].join(' ')}
          >
            <div className={styles.bankInfo}>
              <div className={styles.bankTitleRow}>
                <span className={styles.bankBadgeIcon} aria-hidden="true">
                  <BankTransferIcon width={16} height={16} />
                </span>
                <h3 className={styles.bankTitle}>
                  {t('pages.membership.donations.bankDetails.title')}
                </h3>
              </div>

              <dl className={styles.bankDataList}>
                <div className={styles.bankDataItem}>
                  <dt className={styles.bankDataLabel}>
                    {t('pages.membership.donations.bankDetails.holderLabel')}
                  </dt>
                  <dd className={styles.bankDataValue}>
                    {SOCIOS_PAGE_CONFIG.bankTransfer.accountHolder}
                  </dd>
                </div>

                <div className={styles.bankDataItem}>
                  <dt className={styles.bankDataLabel}>
                    {t('pages.membership.donations.bankDetails.ibanLabel')}
                  </dt>
                  <dd className={styles.ibanValue}>
                    {SOCIOS_PAGE_CONFIG.bankTransfer.ibanDisplay}
                  </dd>
                </div>
              </dl>
            </div>

            <div className={styles.bankActionGroup}>
              <Button
                variant="accentSage"
                size="sm"
                className={styles.copyButton}
                leftIcon={
                  copyState === 'copied' ? (
                    <CheckIcon width={16} height={16} />
                  ) : (
                    <CopyIcon width={16} height={16} />
                  )
                }
                onClick={() => {
                  void handleCopyIban()
                }}
              >
                {t('pages.membership.donations.bankDetails.copyCta')}
              </Button>

              {copyState === 'copied' || copyState === 'error' ? (
                <div role="status" aria-live="polite">
                  {copyState === 'copied' ? (
                    <p className={styles.copyFeedback}>
                      {t('pages.membership.donations.bankDetails.copiedFeedback')}
                    </p>
                  ) : (
                    <p className={styles.copyError}>
                      {t('pages.membership.donations.bankDetails.copyErrorFeedback')}
                    </p>
                  )}
                </div>
              ) : null}
            </div>
          </div>

          <p className={styles.bankSupportNote}>
            {t('pages.membership.donations.bankDetails.supportNote')}
          </p>
        </div>
      </div>
    </PageSection>
  )
}
