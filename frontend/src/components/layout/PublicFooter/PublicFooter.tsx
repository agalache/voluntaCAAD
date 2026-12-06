import { Link } from 'react-router-dom'
import { PRIVATE_AREA_LINK, PUBLIC_MAIN_NAV_ITEMS } from '../../../app/routePaths'
import { type TranslationKey, useTranslation } from '../../../i18n'
import { Logo } from '../../ui'
import { Container } from '../Container/Container'
import styles from './PublicFooter.module.css'

export interface ExternalChannelLink {
  label: string
  href: string
}

export interface LegalLink {
  label: string
  to: string
}

export interface PublicFooterProps {
  brandName?: string
  brandSubtitle?: string
  provisionalDescription?: string
  collaborateHeading?: string
  infoHeading?: string
  donationsLabel?: string
  socialHeading?: string
  socialLinks?: ExternalChannelLink[]
  legalLinks?: LegalLink[]
  year?: number
}

const ROUTE_LABEL_KEY_BY_PATH = new Map<string, TranslationKey>(
  PUBLIC_MAIN_NAV_ITEMS.map((item) => [item.to, item.labelKey]),
)

export function PublicFooter({
  brandName = 'VoluntaCAAD',
  brandSubtitle,
  provisionalDescription,
  collaborateHeading,
  infoHeading,
  donationsLabel,
  socialHeading,
  socialLinks = [],
  legalLinks = [],
  year = new Date().getFullYear(),
}: PublicFooterProps) {
  const { t } = useTranslation()
  const resolvedBrandSubtitle = brandSubtitle ?? t('header.brandSubtitle')
  const resolvedDescription =
    provisionalDescription ?? t('footer.provisionalDescription')
  const resolvedCollaborateHeading = collaborateHeading ?? t('footer.collaborate')
  const resolvedInfoHeading = infoHeading ?? t('footer.information')
  const resolvedDonationsLabel = donationsLabel ?? t('footer.donations')
  const resolvedSocialHeading = socialHeading ?? t('footer.officialChannels')

  const collaborateLinks = [
    {
      to: '/voluntariat',
      label: t(ROUTE_LABEL_KEY_BY_PATH.get('/voluntariat') ?? 'navigation.volunteering'),
    },
    {
      to: '/socis',
      label: t(ROUTE_LABEL_KEY_BY_PATH.get('/socis') ?? 'navigation.membership'),
    },
    { to: '/socis', label: resolvedDonationsLabel, key: 'donacions' },
    {
      to: '/acollides',
      label: t(ROUTE_LABEL_KEY_BY_PATH.get('/acollides') ?? 'navigation.foster'),
    },
    {
      to: '/adopcions',
      label: t(ROUTE_LABEL_KEY_BY_PATH.get('/adopcions') ?? 'navigation.adoptions'),
    },
  ]

  const infoLinks = [
    {
      to: '/contacte',
      label: t(ROUTE_LABEL_KEY_BY_PATH.get('/contacte') ?? 'navigation.contact'),
    },
    {
      to: '/documents',
      label: t(ROUTE_LABEL_KEY_BY_PATH.get('/documents') ?? 'navigation.documents'),
    },
    { to: PRIVATE_AREA_LINK.to, label: t(PRIVATE_AREA_LINK.labelKey) },
  ]

  return (
    <footer className={styles.footer}>
      <Container variant="public" className={styles.inner}>
        <div className={styles.columns}>
          <div className={styles.identity}>
            <Link to="/" className={styles.brandLink}>
              <Logo variant="compact" size="md" decorative />
              <span className={styles.brandText}>
                <span className={styles.brandName}>
                  {brandName === 'VoluntaCAAD' ? (
                    <>
                      Volunta<span className={styles.brandAccent}>CAAD</span>
                    </>
                  ) : (
                    brandName
                  )}
                </span>
                <span className={styles.brandSubtitle}>{resolvedBrandSubtitle}</span>
              </span>
            </Link>
            <p className={styles.description}>{resolvedDescription}</p>
          </div>

          <div className={styles.linkColumns}>
            <nav aria-label={resolvedCollaborateHeading} className={styles.column}>
              <h2 className={styles.columnTitle}>{resolvedCollaborateHeading}</h2>
              <ul className={styles.linkList}>
                {collaborateLinks.map((item) => (
                  <li key={item.key ?? item.to}>
                    <Link to={item.to} className={styles.link}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label={resolvedInfoHeading} className={styles.column}>
              <h2 className={styles.columnTitle}>{resolvedInfoHeading}</h2>
              <ul className={styles.linkList}>
                {infoLinks.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className={styles.link}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>

              {socialLinks.length > 0 ? (
                <div className={styles.socialBlock}>
                  <h3 className={styles.socialTitle}>{resolvedSocialHeading}</h3>
                  <ul className={styles.linkList}>
                    {socialLinks.map((channel) => (
                      <li key={channel.href}>
                        <a
                          href={channel.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.link}
                        >
                          {channel.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </nav>
          </div>
        </div>

        <div className={styles.bottomBar}>
          <p className={styles.copyright}>
            {t('footer.copyright', { year })}
          </p>

          {legalLinks.length > 0 ? (
            <nav aria-label={t('accessibility.legalNavigation')}>
              <ul className={styles.legalList}>
                {legalLinks.map((item) => (
                  <li key={item.to}>
                    <Link to={item.to} className={styles.link}>
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>
      </Container>
    </footer>
  )
}
