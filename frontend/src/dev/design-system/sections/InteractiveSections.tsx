import { type FormEvent, useState } from 'react'
import { I18nProvider } from '../../../i18n'
import {
  Alert,
  type AlertLiveMode,
  type AlertVariant,
  Badge,
  Button,
  Card,
  Checkbox,
  EmptyState,
  ErrorState,
  FormField,
  Input,
  LanguageSelector,
  LoadingState,
  SectionHeading,
  Select,
  Textarea,
} from '../../../components/ui'
import styles from '../DesignSystemPage.module.css'

interface DemoFormState {
  firstName: string
  lastName: string
  email: string
  phone: string
  activity: string
  notes: string
  accepted: boolean
}

type DemoFormErrors = Partial<Record<keyof DemoFormState, string>>

const INITIAL_FORM: DemoFormState = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  activity: '',
  notes: '',
  accepted: false,
}

type UiDemoState = 'ready' | 'loading' | 'empty' | 'error'

export function InteractiveSections() {
  const [form, setForm] = useState<DemoFormState>(INITIAL_FORM)
  const [errors, setErrors] = useState<DemoFormErrors>({})
  const [formSuccess, setFormSuccess] = useState(false)

  const [dynamicAlert, setDynamicAlert] = useState<{
    variant: AlertVariant
    live: AlertLiveMode
    text: string
  } | null>(null)

  const [uiState, setUiState] = useState<UiDemoState>('ready')

  function validateForm(state: DemoFormState): DemoFormErrors {
    const next: DemoFormErrors = {}
    if (!state.firstName.trim()) next.firstName = 'Introduce un nombre ficticio.'
    if (!state.lastName.trim()) next.lastName = 'Introduce apellidos ficticios.'
    if (!state.email.includes('@')) next.email = 'Introduce un correo ficticio válido.'
    if (state.phone.trim() && state.phone.trim().length < 6) {
      next.phone = 'El teléfono ficticio debe tener al menos 6 dígitos.'
    }
    if (!state.activity) next.activity = 'Selecciona una actividad de ejemplo.'
    if (!state.accepted) next.accepted = 'Debes aceptar las condiciones ficticias de prueba.'
    return next
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateForm(form)
    setErrors(nextErrors)
    setFormSuccess(Object.keys(nextErrors).length === 0)
  }

  function handleReset() {
    setForm(INITIAL_FORM)
    setErrors({})
    setFormSuccess(false)
  }

  return (
    <>
      <section id="sec-formularios" className={styles.section} aria-labelledby="heading-formularios">
        <SectionHeading
          id="heading-formularios"
          level={2}
          title="10. Formularios"
          description="Demostración de FormField, Input, Select, Textarea y Checkbox con estados y validación exclusivamente local (sin API, D1 ni localStorage)."
        />

        <div className={`${styles.grid} ${styles.gridTwo}`}>
          <Card padding="md">
            <SectionHeading level={3} title="Estados individuales" />
            <div className={styles.stack}>
              <FormField id="demo-explicit-id" label="Identificador explícito" hint="Usa id='demo-explicit-id'.">
                <Input placeholder="Texto de ejemplo" />
              </FormField>

              <FormField label="Identificador automático requerido" required hint="Generado con useId().">
                <Input placeholder="Campo obligatorio" />
              </FormField>

              <FormField label="Estado con error" error="Este campo muestra un error de ejemplo.">
                <Input defaultValue="Valor incorrecto" />
              </FormField>

              <FormField label="Estado deshabilitado">
                <Input defaultValue="No editable (disabled)" disabled />
              </FormField>

              <FormField label="Estado solo lectura (readOnly)">
                <Input defaultValue="Solo lectura (readOnly)" readOnly />
              </FormField>
            </div>
          </Card>

          <Card padding="md">
            <SectionHeading
              level={3}
              title="Formulario ficticio interactivo"
              description="Los datos son ficticios y se validan únicamente en memoria local."
            />

            <form className={styles.stack} onSubmit={handleSubmit} noValidate>
              <FormField label="Nombre" required error={errors.firstName}>
                <Input
                  name="firstName"
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                  placeholder="Ej. Marta"
                />
              </FormField>

              <FormField label="Apellidos" required error={errors.lastName}>
                <Input
                  name="lastName"
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                  placeholder="Ej. Puig"
                />
              </FormField>

              <FormField
                label="Correo electrónico"
                required
                hint="Solo validación local de formato."
                error={errors.email}
              >
                <Input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="persona.ficticia@example.invalid"
                />
              </FormField>

              <FormField label="Teléfono (opcional)" error={errors.phone}>
                <Input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="600000000"
                />
              </FormField>

              <FormField label="Actividad" required error={errors.activity}>
                <Select
                  name="activity"
                  value={form.activity}
                  onChange={(e) => setForm({ ...form, activity: e.target.value })}
                  placeholder="Selecciona una actividad"
                  options={[
                    { value: 'paseos', label: 'Paseos' },
                    { value: 'limpieza', label: 'Limpieza y mantenimiento' },
                    { value: 'difusion', label: 'Difusión y eventos' },
                  ]}
                />
              </FormField>

              <FormField label="Observaciones" hint="Texto libre de demostración.">
                <Textarea
                  name="notes"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Disponibilidad horaria ficticia..."
                />
              </FormField>

              <FormField label="Condiciones" required error={errors.accepted}>
                <Checkbox
                  label="Acepto las condiciones ficticias de este catálogo"
                  description="No se envía ni almacena ningún dato."
                  checked={form.accepted}
                  onChange={(e) => setForm({ ...form, accepted: e.target.checked })}
                />
              </FormField>

              {formSuccess ? (
                <Alert variant="success" live="polite" title="Validación local superada">
                  Todos los campos ficticios cumplen las reglas locales. No se ha enviado nada.
                </Alert>
              ) : null}

              <div className={styles.row}>
                <Button type="submit" variant="primary">
                  Validar formulario
                </Button>
                <Button type="button" variant="secondary" onClick={handleReset}>
                  Reiniciar
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </section>

      <section id="sec-alertas" className={styles.section} aria-labelledby="heading-alertas">
        <SectionHeading
          id="heading-alertas"
          level={2}
          title="11. Alertas"
          description="Variantes estáticas (live='off') y generador controlado de avisos dinámicos (live='polite' y live='assertive')."
        />

        <div className={styles.stack}>
          <Alert variant="info" title="Información estática">
            Aviso informativo con título y <code>live=&quot;off&quot;</code> (no interrumpe al cargar).
          </Alert>
          <Alert variant="success">Aviso de éxito sin título ni acción.</Alert>
          <Alert
            variant="warning"
            title="Advertencia con acción"
            actions={
              <Button variant="secondary" size="sm">
                Revisar
              </Button>
            }
          >
            Ejemplo de aviso preventivo con botón de acción secundario.
          </Alert>
          <Alert variant="error" title="Error estático de demostración">
            Ejemplo visual de alerta de error sin anuncio automático inicial.
          </Alert>

          <Card variant="subtle" padding="md">
            <SectionHeading level={3} title="Generador de alertas dinámicas" />
            <div className={styles.row}>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  setDynamicAlert({
                    variant: 'success',
                    live: 'polite',
                    text: 'Alerta dinámica cortés (live="polite" / role="status") generada por el usuario.',
                  })
                }
              >
                Generar aviso polite
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() =>
                  setDynamicAlert({
                    variant: 'error',
                    live: 'assertive',
                    text: 'Alerta dinámica asertiva (live="assertive" / role="alert") generada por el usuario.',
                  })
                }
              >
                Generar aviso assertive
              </Button>
              {dynamicAlert ? (
                <Button variant="ghost" size="sm" onClick={() => setDynamicAlert(null)}>
                  Limpiar aviso
                </Button>
              ) : null}
            </div>
            {dynamicAlert ? (
              <Alert variant={dynamicAlert.variant} live={dynamicAlert.live}>
                {dynamicAlert.text}
              </Alert>
            ) : null}
          </Card>
        </div>
      </section>

      <section id="sec-estados" className={styles.section} aria-labelledby="heading-estados">
        <SectionHeading
          id="heading-estados"
          level={2}
          title="12. Estados de interfaz"
          description="Conmutador local entre LoadingState, EmptyState, ErrorState y contenido disponible."
        />

        <Card padding="md">
          <div className={styles.stack}>
            <div className={styles.row}>
              <Button
                variant={uiState === 'loading' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setUiState('loading')}
              >
                Cargando
              </Button>
              <Button
                variant={uiState === 'empty' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setUiState('empty')}
              >
                Sin resultados
              </Button>
              <Button
                variant={uiState === 'error' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setUiState('error')}
              >
                Error
              </Button>
              <Button
                variant={uiState === 'ready' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setUiState('ready')}
              >
                Contenido disponible
              </Button>
            </div>

            {uiState === 'loading' ? (
              <LoadingState
                label="Cargando ejemplo..."
                description="Simulación local de carga sin llamadas de red."
              />
            ) : null}

            {uiState === 'empty' ? (
              <EmptyState
                title="Sin elementos para mostrar"
                description="Estado vacío de demostración con acción de restablecimiento."
                actions={
                  <Button variant="secondary" size="sm" onClick={() => setUiState('ready')}>
                    Mostrar contenido
                  </Button>
                }
              />
            ) : null}

            {uiState === 'error' ? (
              <ErrorState
                title="No se pudo completar la simulación"
                description="Mensaje controlado sin detalles técnicos sensibles."
                retryLabel="Reintentar"
                onRetry={() => setUiState('ready')}
              />
            ) : null}

            {uiState === 'ready' ? (
              <Alert variant="success" title="Contenido disponible">
                Vista simulada en estado operativo. Cambia de estado con los botones superiores.
              </Alert>
            ) : null}
          </div>
        </Card>
      </section>

      <section id="sec-accesibilidad" className={styles.section} aria-labelledby="heading-accesibilidad">
        <SectionHeading
          id="heading-accesibilidad"
          level={2}
          title="13. Accesibilidad"
          description="Comprobaciones prácticas de foco, tamaño táctil, textos largos, estados sin depender solo del color y controles disabled/read-only."
        />

        <div className={`${styles.grid} ${styles.gridTwo}`}>
          <Card padding="md">
            <SectionHeading level={3} title="Indicadores y etiquetas sin solo color" />
            <div className={styles.row}>
              <Badge variant="success" icon={<span aria-hidden="true">✓</span>}>
                Estado positivo con texto e icono
              </Badge>
              <Badge variant="error" icon={<span aria-hidden="true">×</span>}>
                Error con texto e icono
              </Badge>
            </div>
            <p className={styles.metaText}>
              Todos los indicadores comunican su significado mediante texto e icono opcional, no
              únicamente por color.
            </p>
          </Card>

          <Card padding="md">
            <SectionHeading level={3} title="Teclado, zoom y movimiento reducido" />
            <ul className={styles.stack}>
              <li>Navegación por teclado: pulsa Tab para recorrer enlaces, botones y controles.</li>
              <li>Área táctil mínima: botones e inputs aplican <code>--touch-target-min</code> (44 px).</li>
              <li>Zoom al 200% y textos largos: cuadrículas fluidas y envoltura de texto sin cortes.</li>
              <li>Movimiento reducido: spinners respetan <code>prefers-reduced-motion: reduce</code>.</li>
            </ul>
          </Card>

          <Card padding="md">
            <SectionHeading level={3} title="Selector de idioma (aislado)" />
            <I18nProvider syncDocumentLang={false} persistLanguage={false}>
              <LanguageSelector />
            </I18nProvider>
            <p className={styles.metaText}>
              Demostración aislada de estados CA/ES sin alterar el atributo global del documento.
            </p>
          </Card>
        </div>
      </section>
    </>
  )
}
