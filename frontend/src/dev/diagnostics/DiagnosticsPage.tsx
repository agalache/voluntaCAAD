import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, type BadgeVariant, Button, Card, Logo } from '../../components/ui'
import { ApiError } from '../../services/api'
import { getBackendHealth, getDatabaseHealth } from '../../services/health'
import styles from './DiagnosticsPage.module.css'

type ServiceStatus =
  | 'checking'
  | 'operational'
  | 'unavailable'
  | 'unverifiable'

interface SystemHealthState {
  backend: ServiceStatus
  database: ServiceStatus
  environment: string
  lastCheckedAt: string | null
  errorMessage: string | null
}

const STATUS_LABELS: Record<ServiceStatus, string> = {
  checking: 'Comprobando',
  operational: 'Operativo',
  unavailable: 'No disponible',
  unverifiable: 'No verificable',
}

function formatTimestamp(isoString: string | null): string {
  if (!isoString) {
    return 'Pendiente'
  }

  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) {
    return isoString
  }

  return new Intl.DateTimeFormat('es-ES', {
    dateStyle: 'short',
    timeStyle: 'medium',
  }).format(date)
}

function getEnvironmentLabel(): string {
  return import.meta.env.VITE_APP_ENV || 'development'
}

async function fetchSystemHealth(
  signal: AbortSignal,
): Promise<SystemHealthState | null> {
  let detectedEnvironment = getEnvironmentLabel()

  try {
    const backendResult = await getBackendHealth(signal)
    detectedEnvironment = backendResult.environment || detectedEnvironment
  } catch (error) {
    if (error instanceof ApiError && error.isAborted) {
      return null
    }

    const message =
      error instanceof ApiError
        ? error.message
        : 'No se pudo comprobar la conexión con el backend.'

    return {
      backend: 'unavailable',
      database: 'unverifiable',
      environment: detectedEnvironment,
      lastCheckedAt: new Date().toISOString(),
      errorMessage: `${message} La base de datos no puede verificarse sin conexión al backend.`,
    }
  }

  try {
    const dbResult = await getDatabaseHealth(signal)
    const isDbConnected = dbResult.database === 'connected'

    return {
      backend: 'operational',
      database: isDbConnected ? 'operational' : 'unavailable',
      environment: dbResult.environment || detectedEnvironment,
      lastCheckedAt: new Date().toISOString(),
      errorMessage: isDbConnected
        ? null
        : 'La base de datos no está disponible en este momento.',
    }
  } catch (error) {
    if (error instanceof ApiError && error.isAborted) {
      return null
    }

    const message =
      error instanceof ApiError
        ? error.message
        : 'No se pudo verificar la conexión con la base de datos.'

    return {
      backend: 'operational',
      database: 'unavailable',
      environment: detectedEnvironment,
      lastCheckedAt: new Date().toISOString(),
      errorMessage: message,
    }
  }
}

export function DiagnosticsPage() {
  const [health, setHealth] = useState<SystemHealthState>({
    backend: 'checking',
    database: 'checking',
    environment: getEnvironmentLabel(),
    lastCheckedAt: null,
    errorMessage: null,
  })
  const [isChecking, setIsChecking] = useState(true)
  const abortControllerRef = useRef<AbortController | null>(null)

  async function handleCheckConnections() {
    abortControllerRef.current?.abort()
    const controller = new AbortController()
    abortControllerRef.current = controller

    setIsChecking(true)
    setHealth((prev) => ({
      ...prev,
      backend: 'checking',
      database: 'checking',
      errorMessage: null,
    }))

    const nextState = await fetchSystemHealth(controller.signal)
    if (nextState && !controller.signal.aborted) {
      setHealth(nextState)
    }
    if (!controller.signal.aborted) {
      setIsChecking(false)
    }
  }

  useEffect(() => {
    const controller = new AbortController()
    abortControllerRef.current = controller

    void fetchSystemHealth(controller.signal).then((nextState) => {
      if (nextState && !controller.signal.aborted) {
        setHealth(nextState)
      }
      if (!controller.signal.aborted) {
        setIsChecking(false)
      }
    })

    return () => {
      controller.abort()
    }
  }, [])

  const statusBadgeVariant: Record<ServiceStatus, BadgeVariant> = {
    checking: 'info',
    operational: 'success',
    unavailable: 'error',
    unverifiable: 'warning',
  }

  return (
    <main lang="es" className={styles.container}>
      <Card className={styles.card} padding="lg">
        <header className={styles.header}>
          <Logo
            variant="compact"
            size="md"
            alt="Logotipo de VoluntaCAAD"
            className={styles.logo}
          />
          <h1 className={styles.title}>VoluntaCAAD</h1>
          <p className={styles.subtitle}>Plataforma de gestión del voluntariado</p>
          <Badge variant="neutral">Entorno de desarrollo</Badge>
        </header>

        <section
          className={styles.systemStatus}
          aria-labelledby="system-status-title"
          aria-live="polite"
        >
          <h2 id="system-status-title" className={styles.sectionTitle}>
            Estado del sistema
          </h2>

          <dl className={styles.statusList}>
            <div className={styles.statusItem}>
              <dt className={styles.statusLabel}>Frontend</dt>
              <dd className={styles.statusValueWrap}>
                <Badge variant="success">Operativo</Badge>
              </dd>
            </div>

            <div className={styles.statusItem}>
              <dt className={styles.statusLabel}>Backend</dt>
              <dd className={styles.statusValueWrap}>
                <Badge variant={statusBadgeVariant[health.backend]}>
                  {STATUS_LABELS[health.backend]}
                </Badge>
              </dd>
            </div>

            <div className={styles.statusItem}>
              <dt className={styles.statusLabel}>Base de datos</dt>
              <dd className={styles.statusValueWrap}>
                <Badge variant={statusBadgeVariant[health.database]}>
                  {STATUS_LABELS[health.database]}
                </Badge>
              </dd>
            </div>

            <div className={styles.statusItem}>
              <dt className={styles.statusLabel}>Entorno actual</dt>
              <dd className={`${styles.statusValueWrap} ${styles.statusValue}`}>
                {health.environment}
              </dd>
            </div>

            <div className={styles.statusItem}>
              <dt className={styles.statusLabel}>Última comprobación</dt>
              <dd className={`${styles.statusValueWrap} ${styles.statusValue}`}>
                {formatTimestamp(health.lastCheckedAt)}
              </dd>
            </div>
          </dl>

          {health.errorMessage ? (
            <Alert variant="error" live="assertive" className={styles.errorAlert}>
              {health.errorMessage}
            </Alert>
          ) : null}

          <Button
            variant="primary"
            fullWidth
            loading={isChecking}
            loadingText="Comprobando..."
            onClick={() => void handleCheckConnections()}
          >
            Comprobar conexiones
          </Button>

          <nav className={styles.devLinks} aria-label="Herramientas de desarrollo">
            <Link to="/dev/design-system" className={styles.devLink}>
              Sistema de diseño
            </Link>
            <Link to="/" className={styles.devLink}>
              Ir a la web pública
            </Link>
          </nav>
        </section>
      </Card>
    </main>
  )
}

export default DiagnosticsPage
