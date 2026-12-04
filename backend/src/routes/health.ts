import { checkDatabaseConnection } from '../services/database'

export interface HealthResponse {
  status: 'ok'
  application: 'VoluntaCAAD'
  environment: string
  timestamp: string
}

export interface DatabaseHealthResponse {
  status: 'ok'
  database: 'connected'
  environment: string
  timestamp: string
}

export interface DatabaseHealthErrorResponse {
  status: 'error'
  database: 'unavailable'
  message: string
  timestamp: string
}

export function handleHealthCheck(env: Env): Response {
  const payload: HealthResponse = {
    status: 'ok',
    application: 'VoluntaCAAD',
    environment: env.ENVIRONMENT ?? 'development',
    timestamp: new Date().toISOString(),
  }

  return Response.json(payload, { status: 200 })
}

export async function handleDatabaseHealthCheck(env: Env): Promise<Response> {
  try {
    const isConnected = await checkDatabaseConnection(env.DB)

    if (!isConnected) {
      const errorPayload: DatabaseHealthErrorResponse = {
        status: 'error',
        database: 'unavailable',
        message: 'Database connection unavailable',
        timestamp: new Date().toISOString(),
      }
      return Response.json(errorPayload, { status: 503 })
    }

    const payload: DatabaseHealthResponse = {
      status: 'ok',
      database: 'connected',
      environment: env.ENVIRONMENT ?? 'development',
      timestamp: new Date().toISOString(),
    }

    return Response.json(payload, { status: 200 })
  } catch {
    const errorPayload: DatabaseHealthErrorResponse = {
      status: 'error',
      database: 'unavailable',
      message: 'Database connection unavailable',
      timestamp: new Date().toISOString(),
    }
    return Response.json(errorPayload, { status: 503 })
  }
}
