import { useEffect, useRef, useState } from 'react'
import { ApiError } from './services/api'
import { getBackendHealth, getDatabaseHealth } from './services/health'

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

export default function App() {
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

  return (
    <main className="app-container">
      <div className="status-card">
        <header className="app-header">
          <h1 className="app-title">VoluntaCAAD</h1>
          <p className="app-subtitle">Plataforma de gestión del voluntariado</p>
          <p className="app-env">Entorno de desarrollo</p>
        </header>

        <section
          className="system-status"
          aria-labelledby="system-status-title"
          aria-live="polite"
        >
          <h2 id="system-status-title" className="section-title">
            Estado del sistema
          </h2>

          <dl className="status-list">
            <div className="status-item">
              <dt>Frontend</dt>
              <dd>
                <span className="status-badge status-badge--operational">
                  Operativo
                </span>
              </dd>
            </div>

            <div className="status-item">
              <dt>Backend</dt>
              <dd>
                <span className={`status-badge status-badge--${health.backend}`}>
                  {STATUS_LABELS[health.backend]}
                </span>
              </dd>
            </div>

            <div className="status-item">
              <dt>Base de datos</dt>
              <dd>
                <span className={`status-badge status-badge--${health.database}`}>
                  {STATUS_LABELS[health.database]}
                </span>
              </dd>
            </div>

            <div className="status-item">
              <dt>Entorno actual</dt>
              <dd className="status-value">{health.environment}</dd>
            </div>

            <div className="status-item">
              <dt>Última comprobación</dt>
              <dd className="status-value">
                {formatTimestamp(health.lastCheckedAt)}
              </dd>
            </div>
          </dl>

          {health.errorMessage ? (
            <p className="status-error" role="alert">
              {health.errorMessage}
            </p>
          ) : null}

          <button
            type="button"
            className="check-button"
            onClick={() => void handleCheckConnections()}
            disabled={isChecking}
          >
            {isChecking ? 'Comprobando...' : 'Comprobar conexiones'}
          </button>
        </section>
      </div>
    </main>
  )
}
