import { Link } from 'react-router-dom'
import { PageSection } from '../../components/layout'
import { Badge, Card, SectionHeading } from '../../components/ui'
import { useTranslation } from '../../i18n'
import type { ProvisionalPageContent } from './publicPagesContent'

export interface ProvisionalPageViewProps {
  content: ProvisionalPageContent
  showHomeAction?: boolean
}

export function ProvisionalPageView({
  content,
  showHomeAction = false,
}: ProvisionalPageViewProps) {
  const { t } = useTranslation()

  return (
    <PageSection container="public" spacing="normal">
      <Card padding="lg" as="div">
        <SectionHeading
          level={1}
          title={t(content.titleKey)}
          description={t(content.descriptionKey)}
          actions={<Badge variant="info">{t(content.statusLabelKey)}</Badge>}
        />
        <p>
          {t('pages.provisional.configuredRoute')} <code>{content.route}</code>
        </p>
        <p>{t(content.bodyKey)}</p>
        {showHomeAction ? (
          <p>
            <Link to="/">{t('pages.provisional.backHome')}</Link>
          </p>
        ) : null}
      </Card>
    </PageSection>
  )
}
