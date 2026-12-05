import { Link } from 'react-router-dom'
import { PageSection } from '../../components/layout'
import { Badge, Card, SectionHeading } from '../../components/ui'
import type { ProvisionalPageContent } from './publicPagesContent'

export interface ProvisionalPageViewProps {
  content: ProvisionalPageContent
  showHomeAction?: boolean
}

export function ProvisionalPageView({
  content,
  showHomeAction = false,
}: ProvisionalPageViewProps) {
  return (
    <PageSection container="public" spacing="normal">
      <Card padding="lg" as="div">
        <SectionHeading
          level={1}
          title={content.title}
          description={content.description}
          actions={<Badge variant="info">{content.statusLabel}</Badge>}
        />
        <p>
          Ruta configurada: <code>{content.route}</code>
        </p>
        <p>{content.body}</p>
        {showHomeAction ? (
          <p>
            <Link to="/">Torna a l’inici</Link>
          </p>
        ) : null}
      </Card>
    </PageSection>
  )
}
