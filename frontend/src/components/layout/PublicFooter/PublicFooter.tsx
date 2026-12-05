import { Link } from 'react-router-dom'
import { PRIVATE_AREA_LINK, PUBLIC_MAIN_NAV_ITEMS } from '../../../app/routePaths'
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

const ROUTE_LABEL_BY_PATH = new Map(
  PUBLIC_MAIN_NAV_ITEMS.map((item) => [item.to, item.label]),
)

export function PublicFooter({
  brandName = 'VoluntaCAAD',
  brandSubtitle = 'Associació de voluntaris · Penedès i Garraf',
  provisionalDescription = 'Espai de coordinació del voluntariat i difusió d’acollides i adopcions (text provisional pendent de validació institucional).',
  collaborateHeading = 'Col·labora',
  infoHeading = 'Informació',
  donationsLabel = 'Donacions',
  socialHeading = 'Canals oficials',
  socialLinks = [],
  legalLinks = [],
  year = new Date().getFullYear(),
}: PublicFooterProps) {
  const collaborateLinks = [
    { to: '/voluntariat', label: ROUTE_LABEL_BY_PATH.get('/voluntariat') ?? 'Voluntariat' },
    { to: '/socis', label: ROUTE_LABEL_BY_PATH.get('/socis') ?? 'Fes-te soci' },
    { to: '/socis', label: donationsLabel, key: 'donacions' },
    { to: '/acollides', label: ROUTE_LABEL_BY_PATH.get('/acollides') ?? 'Acollides' },
    { to: '/adopcions', label: ROUTE_LABEL_BY_PATH.get('/adopcions') ?? 'Adopcions' },
  ]

  const infoLinks = [
    { to: '/contacte', label: ROUTE_LABEL_BY_PATH.get('/contacte') ?? 'Contacte' },
    { to: '/documents', label: ROUTE_LABEL_BY_PATH.get('/documents') ?? 'Documents' },
    { to: PRIVATE_AREA_LINK.to, label: PRIVATE_AREA_LINK.label },
  ]

  return (
    <footer className={styles.footer}>
      <Container variant="public" className={styles.inner}>
        <div className={styles.columns}>
          <div className={styles.identity}>
            <Link to="/" className={styles.brandLink}>
              <Logo variant="compact" size="md" decorative />
              <span className={styles.brandText}>
                <span className={styles.brandName}>{brandName}</span>
                <span className={styles.brandSubtitle}>{brandSubtitle}</span>
              </span>
            </Link>
            <p className={styles.description}>{provisionalDescription}</p>
          </div>

          <div className={styles.linkColumns}>
            <nav aria-label={collaborateHeading} className={styles.column}>
              <h2 className={styles.columnTitle}>{collaborateHeading}</h2>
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

            <nav aria-label={infoHeading} className={styles.column}>
              <h2 className={styles.columnTitle}>{infoHeading}</h2>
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
                  <h3 className={styles.socialTitle}>{socialHeading}</h3>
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
            © {year} {brandName}
          </p>

          {legalLinks.length > 0 ? (
            <nav aria-label="Informació legal">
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
