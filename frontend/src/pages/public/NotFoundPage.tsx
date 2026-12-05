import { Link } from 'react-router-dom'
import { PageSection } from '../../components/layout'
import { SectionHeading } from '../../components/ui'
import styles from './NotFoundPage.module.css'
import { NOT_FOUND_CONTENT } from './publicPagesContent'

export function NotFoundPage() {
  return (
    <PageSection container="reading" spacing="generous">
      <div className={styles.content}>
        <p className={styles.code} aria-hidden="true">
          {NOT_FOUND_CONTENT.code}
        </p>

        <SectionHeading
          level={1}
          align="center"
          title={NOT_FOUND_CONTENT.title}
          description={NOT_FOUND_CONTENT.description}
        />

        <p className={styles.secondaryMessage}>{NOT_FOUND_CONTENT.secondaryMessage}</p>

        <div className={styles.actions}>
          <Link to="/" className={styles.primaryAction}>
            {NOT_FOUND_CONTENT.primaryActionLabel}
          </Link>
          <Link to="/contacte" className={styles.secondaryAction}>
            {NOT_FOUND_CONTENT.secondaryActionLabel}
          </Link>
        </div>
      </div>
    </PageSection>
  )
}
