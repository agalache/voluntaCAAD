import { api } from './api'
import type {
  BackendHealthResponse,
  DatabaseHealthResponse,
} from '../types/health'

export function getBackendHealth(
  signal?: AbortSignal,
): Promise<BackendHealthResponse> {
  return api.get<BackendHealthResponse>('/health', { signal })
}

export function getDatabaseHealth(
  signal?: AbortSignal,
): Promise<DatabaseHealthResponse> {
  return api.get<DatabaseHealthResponse>('/health/db', { signal })
}
