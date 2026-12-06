import { useState } from 'react'
import { Badge, Card, SectionHeading } from '../../../components/ui'
import styles from '../DesignSystemPage.module.css'
import { computeTokenContrastRatio, readCssToken } from '../tokenReaders'

interface ColorItem {
  name: string
  token: string
  purpose: string
  swatchClass: string
}

const CORPORATE_COLORS: ColorItem[] = [
  { name: 'Marrón corporativo', token: '--color-brand', purpose: 'Iconografía, acentos y bordes', swatchClass: styles.swatchBrand },
  { name: 'Arena corporativo', token: '--color-brand-accent', purpose: 'Acento cálido y fondos permitidos', swatchClass: styles.swatchBrandAccent },
  { name: 'Primario', token: '--color-primary', purpose: 'Acción principal (botones y enlaces)', swatchClass: styles.swatchPrimary },
  { name: 'Primario hover', token: '--color-primary-hover', purpose: 'Estado hover de acción primaria', swatchClass: styles.swatchPrimaryHover },
  { name: 'Texto principal', token: '--color-text', purpose: 'Titulares y lectura principal', swatchClass: styles.swatchText },
  { name: 'Texto secundario', token: '--color-text-secondary', purpose: 'Etiquetas y texto de apoyo', swatchClass: styles.swatchTextSecondary },
  { name: 'Fondo general', token: '--color-background', purpose: 'Lienzo general de la aplicación', swatchClass: styles.swatchBackground },
  { name: 'Superficie', token: '--color-surface', purpose: 'Tarjetas y contenedores principales', swatchClass: styles.swatchSurface },
  { name: 'Superficie sutil', token: '--color-surface-subtle', purpose: 'Fondos secundarios y estados neutros', swatchClass: styles.swatchSurfaceSubtle },
  { name: 'Borde decorativo', token: '--color-border', purpose: 'Divisores y bordes no interactivos', swatchClass: styles.swatchBorder },
]

const COMPLEMENTARY_COLORS: ColorItem[] = [
  { name: 'Frambuesa (base)', token: '--color-accent-raspberry', purpose: 'Acento decorativo principal (no usar como texto normal)', swatchClass: styles.swatchRaspberry },
  { name: 'Frambuesa oscuro', token: '--color-accent-raspberry-strong', purpose: 'Texto de acento, eyebrow, H1 destacado y CTA principal público', swatchClass: styles.swatchRaspberryStrong },
  { name: 'Frambuesa suave', token: '--color-accent-raspberry-soft', purpose: 'Fondos suaves, hover secundario y tema Voluntariado', swatchClass: styles.swatchRaspberrySoft },
  { name: 'Verde natural (base)', token: '--color-accent-sage', purpose: 'Acento decorativo natural', swatchClass: styles.swatchSage },
  { name: 'Verde natural oscuro', token: '--color-accent-sage-strong', purpose: 'Texto/iconos en Casas de acogida y banda CAAD', swatchClass: styles.swatchSageStrong },
  { name: 'Verde natural suave', token: '--color-accent-sage-soft', purpose: 'Fondos suaves en Casas de acogida y banda CAAD', swatchClass: styles.swatchSageSoft },
  { name: 'Mostaza (base)', token: '--color-accent-amber', purpose: 'Acento decorativo cálido', swatchClass: styles.swatchAmber },
  { name: 'Mostaza oscuro', token: '--color-accent-amber-strong', purpose: 'Texto/iconos en Socios y donaciones', swatchClass: styles.swatchAmberStrong },
  { name: 'Mostaza suave', token: '--color-accent-amber-soft', purpose: 'Fondos suaves en Socios y donaciones', swatchClass: styles.swatchAmberSoft },
  { name: 'Azul (base)', token: '--color-accent-blue', purpose: 'Acento decorativo sereno', swatchClass: styles.swatchBlue },
  { name: 'Azul oscuro', token: '--color-accent-blue-strong', purpose: 'Texto/iconos en Adopciones', swatchClass: styles.swatchBlueStrong },
  { name: 'Azul suave', token: '--color-accent-blue-soft', purpose: 'Fondos suaves en Adopciones', swatchClass: styles.swatchBlueSoft },
]

const FUNCTIONAL_COLORS: ColorItem[] = [
  { name: 'Éxito (texto)', token: '--color-success', purpose: 'Texto e icono de estado positivo', swatchClass: styles.swatchSuccess },
  { name: 'Éxito (fondo)', token: '--color-success-background', purpose: 'Superficie de éxito', swatchClass: styles.swatchSuccessBg },
  { name: 'Advertencia (texto)', token: '--color-warning', purpose: 'Texto de aviso preventivo', swatchClass: styles.swatchWarning },
  { name: 'Advertencia (fondo)', token: '--color-warning-background', purpose: 'Superficie de advertencia', swatchClass: styles.swatchWarningBg },
  { name: 'Error (texto)', token: '--color-error', purpose: 'Errores y acciones destructivas', swatchClass: styles.swatchError },
  { name: 'Error (fondo)', token: '--color-error-background', purpose: 'Superficie de error', swatchClass: styles.swatchErrorBg },
  { name: 'Información (texto)', token: '--color-info', purpose: 'Mensajes informativos', swatchClass: styles.swatchInfo },
  { name: 'Información (fondo)', token: '--color-info-background', purpose: 'Superficie informativa', swatchClass: styles.swatchInfoBg },
  { name: 'Neutro (texto)', token: '--color-neutral', purpose: 'Estados inactivos o neutros', swatchClass: styles.swatchNeutral },
  { name: 'Neutro (fondo)', token: '--color-neutral-background', purpose: 'Superficie neutra', swatchClass: styles.swatchNeutralBg },
  { name: 'GPP (texto)', token: '--color-gpp', purpose: 'Etiqueta específica GPP', swatchClass: styles.swatchGpp },
  { name: 'GPP (fondo)', token: '--color-gpp-background', purpose: 'Superficie específica GPP', swatchClass: styles.swatchGppBg },
]

type ContrastCriterionType = 'normal-text' | 'large-text' | 'non-text-ui' | 'decorative'

interface ContrastPairItem {
  id: string
  label: string
  fg: string
  bg: string
  criterion: ContrastCriterionType
  sampleClass: string
  sampleText: string
  isDivider?: boolean
}

const CRITERION_DETAILS: Record<ContrastCriterionType, { label: string; minRatio: number | null }> = {
  'normal-text': { label: 'Texto normal (mínimo 4.5:1)', minRatio: 4.5 },
  'large-text': { label: 'Texto grande (mínimo 3:1)', minRatio: 3.0 },
  'non-text-ui': { label: 'Elemento interactivo no textual (mínimo 3:1)', minRatio: 3.0 },
  decorative: { label: 'Elemento puramente decorativo (criterio no aplicable)', minRatio: null },
}

const CONTRAST_PAIRS: ContrastPairItem[] = [
  {
    id: 'text-on-bg',
    label: 'Texto principal',
    fg: '--color-text',
    bg: '--color-background',
    criterion: 'normal-text',
    sampleClass: styles.pairSampleTextOnBg,
    sampleText: 'Texto principal sobre fondo general',
  },
  {
    id: 'secondary-on-surface',
    label: 'Texto secundario',
    fg: '--color-text-secondary',
    bg: '--color-surface',
    criterion: 'normal-text',
    sampleClass: styles.pairSampleSecondaryOnSurface,
    sampleText: 'Texto secundario sobre superficie',
  },
  {
    id: 'primary-button',
    label: 'Botón principal',
    fg: '--color-text-inverse',
    bg: '--color-primary',
    criterion: 'normal-text',
    sampleClass: styles.pairSamplePrimaryBtn,
    sampleText: 'Acción principal',
  },
  {
    id: 'secondary-button',
    label: 'Botón secundario',
    fg: '--color-text',
    bg: '--color-surface',
    criterion: 'normal-text',
    sampleClass: styles.pairSampleSecondaryBtn,
    sampleText: 'Acción secundaria',
  },
  {
    id: 'interactive-border',
    label: 'Borde interactivo',
    fg: '--color-border-interactive',
    bg: '--color-surface',
    criterion: 'non-text-ui',
    sampleClass: styles.pairSampleInteractiveBorder,
    sampleText: 'Control con borde interactivo',
  },
  {
    id: 'decorative-divider',
    label: 'Divisor decorativo',
    fg: '--color-border',
    bg: '--color-surface',
    criterion: 'decorative',
    sampleClass: styles.pairSampleDecorativeDivider,
    sampleText: 'Divisor decorativo',
    isDivider: true,
  },
  {
    id: 'status-success',
    label: 'Estado éxito',
    fg: '--color-success',
    bg: '--color-success-background',
    criterion: 'normal-text',
    sampleClass: styles.pairSampleSuccess,
    sampleText: 'Operativo / Confirmado',
  },
  {
    id: 'status-warning',
    label: 'Estado advertencia',
    fg: '--color-warning',
    bg: '--color-warning-background',
    criterion: 'normal-text',
    sampleClass: styles.pairSampleWarning,
    sampleText: 'Pendiente de revisión',
  },
  {
    id: 'status-error',
    label: 'Estado error',
    fg: '--color-error',
    bg: '--color-error-background',
    criterion: 'normal-text',
    sampleClass: styles.pairSampleError,
    sampleText: 'Error o bloqueo',
  },
  {
    id: 'status-info',
    label: 'Estado información',
    fg: '--color-info',
    bg: '--color-info-background',
    criterion: 'normal-text',
    sampleClass: styles.pairSampleInfo,
    sampleText: 'Información del sistema',
  },
  {
    id: 'status-neutral',
    label: 'Estado neutro',
    fg: '--color-neutral',
    bg: '--color-neutral-background',
    criterion: 'normal-text',
    sampleClass: styles.pairSampleNeutral,
    sampleText: 'Inactivo / Neutro',
  },
  {
    id: 'status-gpp',
    label: 'Clasificación GPP',
    fg: '--color-gpp',
    bg: '--color-gpp-background',
    criterion: 'normal-text',
    sampleClass: styles.pairSampleGpp,
    sampleText: 'Requiere licencia GPP',
  },
  {
    id: 'accent-raspberry-primary',
    label: 'Botón acento frambuesa',
    fg: '--color-text-inverse',
    bg: '--color-accent-raspberry-strong',
    criterion: 'normal-text',
    sampleClass: styles.pairSampleAccentPrimary,
    sampleText: 'Acción principal frambuesa',
  },
  {
    id: 'accent-raspberry-beige',
    label: 'Frambuesa oscuro sobre beige',
    fg: '--color-accent-raspberry-strong',
    bg: '--color-surface-subtle',
    criterion: 'normal-text',
    sampleClass: styles.pairSampleRaspberryBeige,
    sampleText: 'Eyebrow y acento en Hero',
  },
  {
    id: 'accent-raspberry-soft',
    label: 'Frambuesa oscuro sobre suave',
    fg: '--color-accent-raspberry-strong',
    bg: '--color-accent-raspberry-soft',
    criterion: 'normal-text',
    sampleClass: styles.pairSampleRaspberrySoft,
    sampleText: 'Voluntariado',
  },
  {
    id: 'accent-sage-soft',
    label: 'Verde oscuro sobre suave',
    fg: '--color-accent-sage-strong',
    bg: '--color-accent-sage-soft',
    criterion: 'normal-text',
    sampleClass: styles.pairSampleSageSoft,
    sampleText: 'Casas de acogida / CAAD',
  },
  {
    id: 'accent-amber-soft',
    label: 'Mostaza oscuro sobre suave',
    fg: '--color-accent-amber-strong',
    bg: '--color-accent-amber-soft',
    criterion: 'normal-text',
    sampleClass: styles.pairSampleAmberSoft,
    sampleText: 'Socios y donaciones',
  },
  {
    id: 'accent-blue-soft',
    label: 'Azul oscuro sobre suave',
    fg: '--color-accent-blue-strong',
    bg: '--color-accent-blue-soft',
    criterion: 'normal-text',
    sampleClass: styles.pairSampleBlueSoft,
    sampleText: 'Adopciones',
  },
  {
    id: 'text-on-hero-pink',
    label: 'Texto principal sobre rosa Hero',
    fg: '--color-text',
    bg: '--color-accent-raspberry-soft',
    criterion: 'normal-text',
    sampleClass: styles.pairSampleTextOnHeroPink,
    sampleText: 'Título H1 en Hero público',
  },
  {
    id: 'secondary-on-hero-pink',
    label: 'Texto secundario sobre rosa Hero',
    fg: '--color-text-secondary',
    bg: '--color-accent-raspberry-soft',
    criterion: 'normal-text',
    sampleClass: styles.pairSampleSecondaryOnHeroPink,
    sampleText: 'Descripción en Hero público',
  },
]

const TYPE_SCALE = [
  { name: 'xs', token: '--text-xs', weight: '--font-weight-regular', leading: '--leading-normal', className: styles.typeXs, sample: 'Nota legal o metadato breve (CA/ES).' },
  { name: 'sm', token: '--text-sm', weight: '--font-weight-regular', leading: '--leading-normal', className: styles.typeSm, sample: 'Descripció breu d’una activitat de voluntariat al centre.' },
  { name: 'base', token: '--text-base', weight: '--font-weight-regular', leading: '--leading-normal', className: styles.typeBase, sample: 'Texto base de lectura para formularios, tarjetas e información general.' },
  { name: 'lg', token: '--text-lg', weight: '--font-weight-medium', leading: '--leading-normal', className: styles.typeLg, sample: 'Subtítol destacat per a blocs informatius de la web pública.' },
  { name: 'xl', token: '--text-xl', weight: '--font-weight-semibold', leading: '--leading-tight', className: styles.typeXl, sample: 'Encabezado de tarjeta o bloque secundario.' },
  { name: '2xl', token: '--text-2xl', weight: '--font-weight-semibold', leading: '--leading-tight', className: styles.type2xl, sample: 'Títol de secció principal.' },
  { name: '3xl', token: '--text-3xl', weight: '--font-weight-bold', leading: '--leading-tight', className: styles.type3xl, sample: 'Encabezado destacado de página' },
  { name: '4xl', token: '--text-4xl', weight: '--font-weight-bold', leading: '--leading-tight', className: styles.type4xl, sample: 'Portada de campanya pública' },
  { name: '5xl', token: '--text-5xl', weight: '--font-weight-bold', leading: '--leading-tight', className: styles.type5xl, sample: 'VoluntaCAAD' },
]

const SPACE_ITEMS = [
  { token: '--space-0', className: styles.space0 },
  { token: '--space-1', className: styles.space1 },
  { token: '--space-2', className: styles.space2 },
  { token: '--space-3', className: styles.space3 },
  { token: '--space-4', className: styles.space4 },
  { token: '--space-5', className: styles.space5 },
  { token: '--space-6', className: styles.space6 },
  { token: '--space-8', className: styles.space8 },
  { token: '--space-10', className: styles.space10 },
  { token: '--space-12', className: styles.space12 },
  { token: '--space-16', className: styles.space16 },
  { token: '--space-20', className: styles.space20 },
]

const TOKENS_TO_READ = [
  ...CORPORATE_COLORS.map((c) => c.token),
  ...COMPLEMENTARY_COLORS.map((c) => c.token),
  ...FUNCTIONAL_COLORS.map((c) => c.token),
  ...TYPE_SCALE.flatMap((t) => [t.token, t.weight, t.leading]),
  ...SPACE_ITEMS.map((s) => s.token),
  '--touch-target-min',
  '--radius-sm',
  '--radius-md',
  '--radius-lg',
  '--radius-xl',
  '--radius-2xl',
  '--radius-full',
]

function readInitialTokenValues(): Record<string, string> {
  const nextTokens: Record<string, string> = {}
  for (const token of TOKENS_TO_READ) {
    nextTokens[token] = readCssToken(token)
  }
  return nextTokens
}

function readInitialContrasts(): Record<string, number | null> {
  const nextContrasts: Record<string, number | null> = {}
  for (const pair of CONTRAST_PAIRS) {
    nextContrasts[pair.id] = computeTokenContrastRatio(pair.fg, pair.bg)
  }
  return nextContrasts
}

export function FoundationsSections() {
  const [tokenValues] = useState<Record<string, string>>(readInitialTokenValues)
  const [contrasts] = useState<Record<string, number | null>>(readInitialContrasts)

  return (
    <>
      <section id="sec-colores" className={styles.section} aria-labelledby="heading-colores">
        <SectionHeading
          id="heading-colores"
          level={2}
          title="1. Colores"
          description="Paleta corporativa y funcional leída dinámicamente desde tokens.css, junto con combinaciones reales y contraste calculado en navegador."
        />

        <div className={`${styles.grid} ${styles.gridTwo} ${styles.gridThree}`}>
          {CORPORATE_COLORS.map((item) => (
            <Card key={item.token} padding="sm">
              <div className={`${styles.swatch} ${item.swatchClass}`} aria-hidden="true" />
              <strong>{item.name}</strong>
              <code className={styles.codeText}>{item.token}</code>
              <p className={styles.metaText}>
                Valor: {tokenValues[item.token] ?? `var(${item.token})`}
              </p>
              <p className={styles.metaText}>{item.purpose}</p>
            </Card>
          ))}
        </div>

        <SectionHeading level={3} title="Colores complementarios (DEC-FE-007)" />
        <div className={`${styles.grid} ${styles.gridTwo} ${styles.gridThree}`}>
          {COMPLEMENTARY_COLORS.map((item) => (
            <Card key={item.token} padding="sm">
              <div className={`${styles.swatch} ${item.swatchClass}`} aria-hidden="true" />
              <strong>{item.name}</strong>
              <code className={styles.codeText}>{item.token}</code>
              <p className={styles.metaText}>
                Valor: {tokenValues[item.token] ?? `var(${item.token})`}
              </p>
              <p className={styles.metaText}>{item.purpose}</p>
            </Card>
          ))}
        </div>

        <SectionHeading level={3} title="Colores funcionales" />
        <div className={`${styles.grid} ${styles.gridTwo} ${styles.gridThree}`}>
          {FUNCTIONAL_COLORS.map((item) => (
            <Card key={item.token} padding="sm">
              <div className={`${styles.swatch} ${item.swatchClass}`} aria-hidden="true" />
              <strong>{item.name}</strong>
              <code className={styles.codeText}>{item.token}</code>
              <p className={styles.metaText}>
                Valor: {tokenValues[item.token] ?? `var(${item.token})`}
              </p>
              <p className={styles.metaText}>{item.purpose}</p>
            </Card>
          ))}
        </div>

        <SectionHeading level={3} title="Combinaciones y contraste calculado" />
        <div className={`${styles.grid} ${styles.gridTwo} ${styles.gridThree}`}>
          {CONTRAST_PAIRS.map((pair) => {
            const ratio = contrasts[pair.id] ?? null
            const criterion = CRITERION_DETAILS[pair.criterion]
            const isDecorative = criterion.minRatio === null
            const passes = ratio !== null && criterion.minRatio !== null ? ratio >= criterion.minRatio : null

            return (
              <Card key={pair.id} padding="sm">
                <div className={`${styles.pairSample} ${pair.sampleClass}`}>
                  {pair.isDivider ? (
                    <span className={styles.pairDividerLine} aria-label={pair.sampleText} />
                  ) : (
                    <span>{pair.sampleText}</span>
                  )}
                </div>
                <strong>{pair.label}</strong>
                <p className={styles.metaText}>
                  <code className={styles.codeText}>{pair.fg}</code> sobre{' '}
                  <code className={styles.codeText}>{pair.bg}</code>
                </p>
                <p className={styles.metaText}>
                  Ratio calculado: {ratio !== null ? `${ratio.toFixed(2)}:1` : 'Pendiente de navegador'}
                </p>
                <p className={styles.metaText}>Criterio: {criterion.label}</p>
                <div>
                  {isDecorative ? (
                    <Badge variant="neutral">No aplicable (decorativo)</Badge>
                  ) : passes === true ? (
                    <Badge variant="success">Cumple</Badge>
                  ) : passes === false ? (
                    <Badge variant="error">No cumple</Badge>
                  ) : (
                    <Badge variant="info">Pendiente</Badge>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      </section>

      <section id="sec-tipografia" className={styles.section} aria-labelledby="heading-tipografia">
        <SectionHeading
          id="heading-tipografia"
          level={2}
          title="2. Tipografía"
          description="Escala completa (xs a 5xl), pesos, alturas de línea y textos largos de prueba en catalán y castellano."
        />

        <div className={styles.stack}>
          {TYPE_SCALE.map((item) => (
            <Card key={item.name} padding="sm">
              <div className={styles.row}>
                <code className={styles.codeText}>{item.token}</code>
                <span className={styles.metaText}>
                  Tamaño: {tokenValues[item.token] ?? `var(${item.token})`} · Peso:{' '}
                  {tokenValues[item.weight] ?? `var(${item.weight})`} · Línea:{' '}
                  {tokenValues[item.leading] ?? `var(${item.leading})`}
                </span>
              </div>
              <p className={item.className}>{item.sample}</p>
            </Card>
          ))}

          <Card variant="subtle" padding="md">
            <SectionHeading level={3} title="Lectura larga en catalán y castellano (textos ficticios)" />
            <p>
              <strong>Català:</strong> L’associació de voluntariat col·labora setmanalment en el
              benestar dels gossos del centre mitjançant passejos organitzats, suport a la
              socialització i difusió responsable de les adopcions i acollides al territori.
            </p>
            <p>
              <strong>Castellano:</strong> Las personas voluntarias participan de forma
              coordinada en turnos de mañana y tarde, respetando las indicaciones sanitarias,
              la experiencia requerida y la convivencia entre animales para garantizar paseos
              seguros y tranquilos.
            </p>
          </Card>
        </div>
      </section>

      <section id="sec-espaciados" className={styles.section} aria-labelledby="heading-espaciados">
        <SectionHeading
          id="heading-espaciados"
          level={2}
          title="3. Espaciados"
          description="Escala base de 4 px (0.25 rem) representada mediante clases CSS Modules."
        />
        <Card padding="md">
          <div className={styles.stack}>
            {SPACE_ITEMS.map((item) => (
              <div key={item.token} className={styles.spaceRow}>
                <code className={styles.codeText}>
                  {item.token} ({tokenValues[item.token] ?? 'rem'})
                </code>
                <div className={`${styles.spaceBar} ${item.className}`} aria-hidden="true" />
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section id="sec-radios-sombras" className={styles.section} aria-labelledby="heading-radios-sombras">
        <SectionHeading
          id="heading-radios-sombras"
          level={2}
          title="4. Radios, bordes, sombras y controles"
          description="Muestras visuales de radios, elevaciones, tamaño mínimo táctil e indicador de foco."
        />

        <div className={`${styles.grid} ${styles.gridTwo} ${styles.gridThree}`}>
          <div className={`${styles.tokenBox} ${styles.radiusSm}`}>--radius-sm</div>
          <div className={`${styles.tokenBox} ${styles.radiusMd}`}>--radius-md</div>
          <div className={`${styles.tokenBox} ${styles.radiusLg}`}>--radius-lg</div>
          <div className={`${styles.tokenBox} ${styles.radiusXl}`}>--radius-xl</div>
          <div className={`${styles.tokenBox} ${styles.radius2xl}`}>--radius-2xl</div>
          <div className={`${styles.tokenBox} ${styles.radiusFull}`}>--radius-full</div>
          <div className={`${styles.tokenBox} ${styles.shadowSm}`}>--shadow-sm</div>
          <div className={`${styles.tokenBox} ${styles.shadowMd}`}>--shadow-md</div>
          <div className={`${styles.tokenBox} ${styles.shadowLg}`}>--shadow-lg</div>
        </div>

        <Card variant="subtle" padding="md">
          <div className={styles.row}>
            <span className={styles.touchSample}>
              Objetivo táctil mínimo ({tokenValues['--touch-target-min'] ?? '2.75rem'})
            </span>
            <span className={styles.focusDemo}>
              Muestra visual de indicador de foco (--focus-width / --color-focus)
            </span>
          </div>
        </Card>
      </section>
    </>
  )
}
