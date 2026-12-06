import { Link } from 'react-router-dom'
import { Badge, Logo } from '../../components/ui'
import styles from './DesignSystemPage.module.css'
import { ComponentsSections } from './sections/ComponentsSections'
import { FoundationsSections } from './sections/FoundationsSections'
import { InteractiveSections } from './sections/InteractiveSections'
import { LayoutSections } from './sections/LayoutSections'
import { LocalizedFormatsSection } from './sections/LocalizedFormatsSection'

const SECTIONS = [
  { id: 'sec-colores', label: '1. Colores' },
  { id: 'sec-tipografia', label: '2. Tipografía' },
  { id: 'sec-espaciados', label: '3. Espaciados' },
  { id: 'sec-radios-sombras', label: '4. Radios y sombras' },
  { id: 'sec-logotipo', label: '5. Logotipo' },
  { id: 'sec-botones', label: '6. Botones' },
  { id: 'sec-tarjetas', label: '7. Tarjetas' },
  { id: 'sec-indicadores', label: '8. Indicadores' },
  { id: 'sec-encabezados', label: '9. Encabezados' },
  { id: 'sec-formularios', label: '10. Formularios' },
  { id: 'sec-alertas', label: '11. Alertas' },
  { id: 'sec-estados', label: '12. Estados de interfaz' },
  { id: 'sec-accesibilidad', label: '13. Accesibilidad' },
  { id: 'sec-layout-contenidors', label: '14. Layout i contenidors', lang: 'ca' as const },
  { id: 'sec-formats-localitzats', label: '15. Formats localitzats', lang: 'ca' as const },
]

export function DesignSystemPage() {
  return (
    <div lang="es" className={styles.page}>
      <div className={styles.inner}>
        <header className={styles.header}>
          <div className={styles.headerTop}>
            <div className={styles.brandGroup}>
              <Logo variant="compact" size="md" alt="Logotipo oficial de VoluntaCAAD" />
              <div className={styles.titleGroup}>
                <div className={styles.titleRow}>
                  <h1 className={styles.pageTitle}>Sistema de diseño</h1>
                  <Badge variant="info">Entorno DEV</Badge>
                </div>
                <p className={styles.pageDescription}>
                  Catálogo visual e interactivo interno de tokens y componentes UI reales de
                  VoluntaCAAD. Disponible exclusivamente en desarrollo y excluido de los builds PRE y
                  PRO.
                </p>
              </div>
            </div>

            <Link to="/dev/diagnostics" className={styles.backLink}>
              Volver al diagnóstico
            </Link>
          </div>

          <nav aria-label="Secciones del sistema de diseño">
            <ul className={styles.navList}>
              {SECTIONS.map((section) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} lang={section.lang} className={styles.navLink}>
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </header>
      </div>

      <main className={styles.stack}>
        <div className={styles.inner}>
          <div className={styles.stack}>
            <FoundationsSections />
            <ComponentsSections />
            <InteractiveSections />
            <LocalizedFormatsSection />
          </div>
        </div>
        <LayoutSections />
      </main>
    </div>
  )
}

export default DesignSystemPage
