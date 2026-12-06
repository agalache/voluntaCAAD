import { Container, PageSection } from '../../../components/layout'
import { Badge, Card, SectionHeading } from '../../../components/ui'
import styles from '../DesignSystemPage.module.css'

export function LayoutSections() {
  return (
    <section
      id="sec-layout-contenidors"
      lang="ca"
      className={styles.section}
      aria-labelledby="heading-layout-contenidors"
    >
      <Container variant="public">
        <SectionHeading
          id="heading-layout-contenidors"
          level={2}
          title="14. Layout i contenidors"
          description="Demostració real de Container (public, reading, fluid) i PageSection (fons semàntics de banda completa i espaiats verticals)."
        />
      </Container>

      <PageSection background="surface" spacing="compact" as="div">
        <Card variant="outlined" padding="sm">
          <SectionHeading
            level={3}
            title="PageSection (background='surface', spacing='compact') + Container public"
            actions={<Badge variant="info">--container-public (72rem)</Badge>}
          />
          <p className={styles.metaText}>
            El fons blanc ocupa tot l’ample disponible mentre el contingut interior queda centrat
            dins <code className={styles.codeText}>--container-public</code> amb{' '}
            <code className={styles.codeText}>padding-inline: var(--gutter-inline)</code>.
          </p>
        </Card>
      </PageSection>

      <PageSection background="subtle" spacing="normal" container="none" as="div">
        <Container variant="public" data-testid="demo-container-public">
          <Card padding="sm">
            <strong>Container public</strong> — Amplada màxima{' '}
            <code className={styles.codeText}>--container-public</code> (72rem / 1152px amb arrel
            de 16px), marges inclosos en <code className={styles.codeText}>max-inline-size</code>.
          </Card>
        </Container>
      </PageSection>

      <PageSection background="accent" spacing="normal" container="none" as="div">
        <Container variant="reading" data-testid="demo-container-reading">
          <Card padding="sm">
            <strong>Container reading</strong> sobre{' '}
            <code className={styles.codeText}>PageSection background=&quot;accent&quot;</code> —
            Amplada màxima <code className={styles.codeText}>--container-reading</code> (46rem /
            736px) per a lectura còmoda de textos llargs.
          </Card>
        </Container>
      </PageSection>

      <PageSection background="default" spacing="generous" container="none" as="div">
        <Container variant="fluid" data-testid="demo-container-fluid">
          <Card variant="subtle" padding="sm">
            <strong>Container fluid</strong> +{' '}
            <code className={styles.codeText}>spacing=&quot;generous&quot;</code> — Ocupa tot
            l’ample disponible mantenint <code className={styles.codeText}>--gutter-inline</code>.
          </Card>
        </Container>
      </PageSection>

      <PageSection background="surface" spacing="normal" as="div">
        <SectionHeading level={3} title="Graella responsive dins PageSection" />
        <div className={`${styles.grid} ${styles.gridTwo} ${styles.gridThree}`}>
          <Card padding="sm">
            <strong>Columna 1</strong>
            <p className={styles.metaText}>Contingut fictici dins Container public.</p>
          </Card>
          <Card padding="sm">
            <strong>Columna 2</strong>
            <p className={styles.metaText}>Adaptació fluida de 1 a 3 columnes.</p>
          </Card>
          <Card padding="sm">
            <strong>Columna 3</strong>
            <p className={styles.metaText}>Sense padding duplicat entre components.</p>
          </Card>
        </div>
      </PageSection>
    </section>
  )
}
