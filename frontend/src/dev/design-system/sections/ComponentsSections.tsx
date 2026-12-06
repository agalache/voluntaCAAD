import { useState } from 'react'
import {
  ChatHeartIcon,
  CollaborationIcon,
  HeartIcon,
  HomeIcon,
  MailIcon,
  PawIcon,
  PublicCtaBand,
  PublicLinkCard,
} from '../../../components/public'
import {
  Badge,
  type BadgeVariant,
  Button,
  type ButtonSize,
  type ButtonVariant,
  Card,
  Logo,
  type LogoSize,
  type LogoVariant,
  SectionHeading,
} from '../../../components/ui'
import styles from '../DesignSystemPage.module.css'

interface LogoVariantMeta {
  variant: LogoVariant
  resourceName: string
  originalResolution: string
  fileWeight: string
  recommendedUse: string
  note: string
}

const LOGO_VARIANT_META: LogoVariantMeta[] = [
  {
    variant: 'full',
    resourceName: 'logo-full.png',
    originalResolution: '960 × 960 px',
    fileWeight: '480 KB',
    recommendedUse: 'Versión de alta resolución. Para presentaciones de gran tamaño, portadas y zonas destacadas.',
    note: 'Comparte el mismo diseño oficial que compact; en tamaño sm (32 px) usa logo-icon.png y en md (48 px) usa logo-compact.png para optimizar descarga.',
  },
  {
    variant: 'compact',
    resourceName: 'logo-compact.png',
    originalResolution: '256 × 256 px',
    fileWeight: '65 KB',
    recommendedUse: 'Mismo diseño oficial optimizado para cabeceras y tamaños reducidos.',
    note: 'En tamaño sm (32 px) cambia automáticamente a logo-icon.png porque el texto curvo pierde legibilidad por debajo de 64 px.',
  },
  {
    variant: 'icon',
    resourceName: 'logo-icon.png',
    originalResolution: '512 × 512 px',
    fileWeight: '132 KB',
    recommendedUse: 'Isotipo sin texto exterior. Para espacios pequeños.',
    note: 'Utiliza siempre logo-icon.png en todos los tamaños (sm, md, lg, xl).',
  },
]
const LOGO_SIZES: LogoSize[] = ['sm', 'md', 'lg', 'xl']

const BUTTON_VARIANTS: ButtonVariant[] = [
  'primary',
  'secondary',
  'soft',
  'ghost',
  'danger',
  'accentPrimary',
  'accentSecondary',
  'accentSage',
  'accentInverse',
]
const BUTTON_SIZES: ButtonSize[] = ['sm', 'md', 'lg']

const BADGE_ITEMS: { variant: BadgeVariant; label: string; icon?: string }[] = [
  { variant: 'success', label: 'Activo', icon: '✓' },
  { variant: 'warning', label: 'Pendiente', icon: '!' },
  { variant: 'error', label: 'Bloqueado', icon: '×' },
  { variant: 'info', label: 'Información', icon: 'i' },
  { variant: 'neutral', label: 'Inactivo' },
  { variant: 'gpp', label: 'GPP', icon: '★' },
  { variant: 'neutral', label: 'No GPP' },
]

export function ComponentsSections() {
  const [pgVariant, setPgVariant] = useState<ButtonVariant>('primary')
  const [pgSize, setPgSize] = useState<ButtonSize>('md')
  const [pgDisabled, setPgDisabled] = useState(false)
  const [pgLoading, setPgLoading] = useState(false)
  const [pgFullWidth, setPgFullWidth] = useState(false)
  const [clickCount, setClickCount] = useState(0)

  const jsxSnippet = `<Button variant="${pgVariant}" size="${pgSize}"${pgDisabled ? ' disabled' : ''}${pgLoading ? ' loading loadingText="Procesando..."' : ''}${pgFullWidth ? ' fullWidth' : ''}>Botón de prueba</Button>`

  return (
    <>
      <section id="sec-logotipo" className={styles.section} aria-labelledby="heading-logotipo">
        <SectionHeading
          id="heading-logotipo"
          level={2}
          title="5. Logotipo"
          description="Variantes y tamaños reales del componente Logo sobre fondos recomendados y contenedor oscuro con superficie clara interior."
        />

        <div className={`${styles.grid} ${styles.gridThree}`}>
          {LOGO_VARIANT_META.map((meta) => (
            <Card key={meta.variant} padding="md">
              <SectionHeading level={3} title={`Variante: ${meta.variant}`} />
              <div className={styles.row}>
                {LOGO_SIZES.map((size) => (
                  <div key={size} className={styles.stack}>
                    <Logo
                      variant={meta.variant}
                      size={size}
                      alt={`Logotipo VoluntaCAAD (${meta.variant}, ${size})`}
                    />
                    <span className={styles.metaText}>{size}</span>
                  </div>
                ))}
              </div>
              <p className={styles.metaText}>
                Recurso principal: <code className={styles.codeText}>{meta.resourceName}</code>
              </p>
              <p className={styles.metaText}>
                Resolución original: {meta.originalResolution} · Peso: {meta.fileWeight}
              </p>
              <p className={styles.metaText}>Uso recomendado: {meta.recommendedUse}</p>
              <p className={styles.metaText}>{meta.note}</p>
            </Card>
          ))}
        </div>

        <div className={`${styles.grid} ${styles.gridTwo} ${styles.gridThree}`}>
          <div className={`${styles.logoSurface} ${styles.surfaceWhite}`}>
            <Logo variant="compact" size="lg" alt="Logotipo sobre blanco" />
            <span className={styles.metaText}>Blanco (#FFFFFF) — Recomendado</span>
          </div>
          <div className={`${styles.logoSurface} ${styles.surfaceCanvas}`}>
            <Logo variant="compact" size="lg" alt="Logotipo sobre fondo general" />
            <span className={styles.metaText}>Fondo general (#FAF8F5) — Recomendado</span>
          </div>
          <div className={`${styles.logoSurface} ${styles.surfaceBeige}`}>
            <Logo variant="compact" size="lg" alt="Logotipo sobre beige suave" />
            <span className={styles.metaText}>Beige suave (#F1EBE5) — Recomendado</span>
          </div>
          <div className={`${styles.logoSurface} ${styles.surfaceSand}`}>
            <Logo variant="compact" size="lg" alt="Logotipo sobre arena" />
            <span className={styles.metaText}>Arena (#CAB296) — Permitido</span>
          </div>
          <div className={styles.surfaceDarkOuter}>
            <div className={styles.surfaceLightInner}>
              <Logo variant="compact" size="lg" decorative />
            </div>
            <span className={styles.metaText}>
              Contenedor oscuro con superficie clara interior (variante decorativa sin alt)
            </span>
          </div>
        </div>
      </section>

      <section id="sec-botones" className={styles.section} aria-labelledby="heading-botones">
        <SectionHeading
          id="heading-botones"
          level={2}
          title="6. Botones"
          description="Variantes, tamaños, estados reales y playground interactivo con contador de activaciones."
        />

        <Card padding="md">
          <SectionHeading level={3} title="Variantes y tamaños" />
          <div className={styles.stack}>
            {BUTTON_SIZES.map((size) => (
              <div key={size} className={styles.row}>
                <code className={styles.codeText}>{size}</code>
                {BUTTON_VARIANTS.map((variant) => (
                  <Button key={`${size}-${variant}`} variant={variant} size={size}>
                    {variant}
                  </Button>
                ))}
              </div>
            ))}
          </div>
        </Card>

        <Card padding="md">
          <SectionHeading level={3} title="Estados y casos especiales" />
          <div className={styles.row}>
            <Button variant="primary">Normal</Button>
            <Button variant="accentPrimary">Acento frambuesa</Button>
            <Button variant="accentSecondary">Acento secundario</Button>
            <Button variant="accentPrimary" className={styles.buttonFocusSample}>
              Foco frambuesa
            </Button>
            <Button variant="primary" className={styles.buttonFocusSample}>
              Muestra foco
            </Button>
            <Button variant="primary" disabled>
              Disabled
            </Button>
            <Button variant="primary" loading loadingText="Cargando...">
              Enviar
            </Button>
            <Button variant="secondary" leftIcon={<span aria-hidden="true">+</span>}>
              Con icono inicial
            </Button>
            <Button variant="soft" rightIcon={<span aria-hidden="true">→</span>}>
              Con icono final
            </Button>
            <Button variant="primary" type="submit">
              Botón submit
            </Button>
            <Button variant="ghost">
              Etiqueta larga de ejemplo para comprobar ajuste de línea en móvil
            </Button>
          </div>
          <Button variant="primary" fullWidth>
            Botón ancho completo (fullWidth)
          </Button>
        </Card>

        <Card variant="subtle" padding="md">
          <SectionHeading
            level={3}
            title="Playground interactivo de Button"
            description="Configura las props y comprueba que disabled y loading bloquean nuevas activaciones."
          />
          <div className={styles.row}>
            <label className={styles.stack}>
              <span className={styles.metaText}>Variante</span>
              <select
                aria-label="Variante del botón"
                value={pgVariant}
                onChange={(e) => setPgVariant(e.target.value as ButtonVariant)}
              >
                {BUTTON_VARIANTS.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.stack}>
              <span className={styles.metaText}>Tamaño</span>
              <select
                aria-label="Tamaño del botón"
                value={pgSize}
                onChange={(e) => setPgSize(e.target.value as ButtonSize)}
              >
                {BUTTON_SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className={styles.row}>
              <input
                type="checkbox"
                checked={pgDisabled}
                onChange={(e) => setPgDisabled(e.target.checked)}
              />
              <span>Disabled</span>
            </label>

            <label className={styles.row}>
              <input
                type="checkbox"
                checked={pgLoading}
                onChange={(e) => setPgLoading(e.target.checked)}
              />
              <span>Loading</span>
            </label>

            <label className={styles.row}>
              <input
                type="checkbox"
                checked={pgFullWidth}
                onChange={(e) => setPgFullWidth(e.target.checked)}
              />
              <span>Full width</span>
            </label>
          </div>

          <div className={styles.stack} data-testid="button-playground-container">
            <Button
              variant={pgVariant}
              size={pgSize}
              disabled={pgDisabled}
              loading={pgLoading}
              loadingText="Procesando..."
              fullWidth={pgFullWidth}
              data-testid="playground-button"
              onClick={() => setClickCount((prev) => prev + 1)}
            >
              Botón de prueba
            </Button>
            <p className={styles.metaText} data-testid="button-click-count">
              Activaciones registradas: <strong>{clickCount}</strong>
            </p>
            <pre className={styles.codeBlock}>
              <code>{jsxSnippet}</code>
            </pre>
          </div>
        </Card>
      </section>

      <section id="sec-tarjetas" className={styles.section} aria-labelledby="heading-tarjetas">
        <SectionHeading
          id="heading-tarjetas"
          level={2}
          title="7. Tarjetas"
          description="Variantes default, subtle, outlined y elevated de Card en cuadrícula responsive."
        />

        <div className={`${styles.grid} ${styles.gridTwo}`}>
          <Card variant="default" padding="md">
            <SectionHeading level={3} title="Tarjeta informativa (default)" />
            <p>Contenedor estándar con fondo blanco, borde sutil y sombra ligera.</p>
          </Card>

          <Card
            variant="subtle"
            padding="md"
            header={<SectionHeading level={3} title="Tarjeta con encabezado (subtle)" />}
          >
            <p>Separa visualmente el bloque de cabecera del cuerpo principal de la tarjeta.</p>
          </Card>

          <Card
            variant="outlined"
            padding="md"
            header={<SectionHeading level={3} title="Tarjeta con acciones (outlined)" />}
            actions={
              <>
                <Button variant="secondary" size="sm">
                  Cancelar
                </Button>
                <Button variant="primary" size="sm">
                  Confirmar
                </Button>
              </>
            }
          >
            <p>Incluye zona dedicada para botones de acción alineados de forma adaptable.</p>
          </Card>

          <Card variant="elevated" padding="lg">
            <SectionHeading level={3} title="Tarjeta con contenido largo (elevated)" />
            <p>
              Este bloque comprueba cómo responde una tarjeta con texto extenso en pantallas
              móviles de 320 px y escritorios amplios sin generar desbordamiento horizontal ni
              romper la jerarquía de espaciados.
            </p>
          </Card>
        </div>

        <SectionHeading
          level={3}
          title="Tarjetas de enlace público (PublicLinkCard · DEC-FE-007)"
          description="Cuatro variantes cromáticas reales sobre enlaces semánticos completos con banda superior de 5 px e icono en caja blanca."
        />
        <div className={`${styles.grid} ${styles.gridTwo}`}>
          <PublicLinkCard
            to="/voluntariat"
            title="Voluntariado (raspberry)"
            description="Variante principal frambuesa para participación del voluntariado."
            icon={<PawIcon width={28} height={28} />}
            accent="raspberry"
          />
          <PublicLinkCard
            to="/acollides"
            title="Casas de acogida (sage)"
            description="Variante verde natural para acogidas temporales."
            icon={<HomeIcon width={28} height={28} />}
            accent="sage"
          />
          <PublicLinkCard
            to="/socis"
            title="Socios y donaciones (amber)"
            description="Variante mostaza para aportaciones y personas socias."
            icon={<CollaborationIcon width={28} height={28} />}
            accent="amber"
          />
          <PublicLinkCard
            to="/adopcions"
            title="Adopciones (blue)"
            description="Variante azul para procesos de adopción responsable."
            icon={<HeartIcon width={28} height={28} />}
            accent="blue"
          />
        </div>

        <SectionHeading
          level={3}
          title="Bandas institucionales / CTA (PublicCtaBand · DEC-FE-007)"
          description="Variante verde natural horizontal (sage + accentSage) y variante frambuesa oscura centrada (raspberry + accentInverse)."
        />
        <div className={styles.stack}>
          <PublicCtaBand
            id="catalog-public-cta-band-sage"
            tone="sage"
            headingLevel={3}
            contained
            eyebrow="Nuestro compromiso"
            title="Al lado de los animales del CAAD"
            description="Ejemplo real del componente PublicCtaBand reutilizable en páginas públicas con variante verde natural (sage) y botón accentSage."
            ctaLabel="Participa"
            ctaTo="/voluntariat"
            icon={<CollaborationIcon width={32} height={32} />}
          />
          <PublicCtaBand
            id="catalog-public-cta-band-raspberry"
            tone="raspberry"
            layout="centered"
            headingLevel={3}
            contained
            title="¿Quieres ayudar pero no sabes por dónde empezar?"
            description="Ejemplo real de PublicCtaBand con variante frambuesa oscura centrada (raspberry) y botón accentInverse sobre fondo oscuro."
            ctaLabel="Contacta con nosotros"
            ctaTo="/contacte"
            icon={<ChatHeartIcon width={30} height={30} />}
            ctaIconLeft={<MailIcon width={18} height={18} />}
          />
        </div>
      </section>

      <section id="sec-indicadores" className={styles.section} aria-labelledby="heading-indicadores">
        <SectionHeading
          id="heading-indicadores"
          level={2}
          title="8. Indicadores (Badge)"
          description="Variantes semánticas exclusivamente visuales (datos ficticios de ejemplo), con y sin iconos y etiquetas largas."
        />

        <Card padding="md">
          <div className={styles.row}>
            {BADGE_ITEMS.map((item) => (
              <Badge
                key={`${item.variant}-${item.label}`}
                variant={item.variant}
                icon={item.icon ? <span aria-hidden="true">{item.icon}</span> : undefined}
              >
                {item.label}
              </Badge>
            ))}
            <Badge variant="info">Etiqueta informativa larga de ejemplo en catálogo</Badge>
          </div>
        </Card>
      </section>

      <section id="sec-encabezados" className={styles.section} aria-labelledby="heading-encabezados">
        <SectionHeading
          id="heading-encabezados"
          level={2}
          title="9. Encabezados (SectionHeading)"
          description="Niveles semánticos válidos dentro del catálogo, descripción, acciones y alineación."
        />

        <div className={styles.stack}>
          <Card padding="md">
            <SectionHeading
              level={3}
              title="Encabezado nivel 3 con acción"
              description="Descripción breve que acompaña al título de sección."
              actions={
                <Button variant="soft" size="sm">
                  Acción contextual
                </Button>
              }
            />
          </Card>
          <Card padding="md">
            <SectionHeading
              level={4}
              align="center"
              title="Encabezado nivel 4 centrado con texto largo de ejemplo para validar el salto de línea en dispositivos estrechos"
              description="Subtítulo centrado debajo del encabezado principal."
            />
          </Card>
        </div>
      </section>
    </>
  )
}
