export const DEFAULT_TIMEOUT_MS = 10_000

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

export type ApiErrorCode =
  | 'HTTP_ERROR'
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'ABORTED'
  | 'INVALID_RESPONSE'

export class ApiError extends Error {
  readonly status: number | null
  readonly code: ApiErrorCode
  readonly isTimeout: boolean
  readonly isNetworkError: boolean
  readonly isAborted: boolean

  constructor(
    message: string,
    options: {
      status?: number | null
      code: ApiErrorCode
    },
  ) {
    super(message)
    this.name = 'ApiError'
    this.status = options.status ?? null
    this.code = options.code
    this.isTimeout = options.code === 'TIMEOUT'
    this.isNetworkError = options.code === 'NETWORK_ERROR'
    this.isAborted = options.code === 'ABORTED'
  }
}

export interface ApiRequestOptions {
  method?: HttpMethod
  body?: unknown
  headers?: Record<string, string>
  timeoutMs?: number
  signal?: AbortSignal
  credentials?: RequestCredentials
}

export interface ApiClientConfig {
  baseUrl?: string
  timeoutMs?: number
  fetchImpl?: typeof fetch
}

function getDefaultBaseUrl(): string {
  const envBaseUrl =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_API_BASE_URL
      : undefined
  return envBaseUrl || '/api'
}

function buildUrl(baseUrl: string, path: string): string {
  const normalizedBase = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return `${normalizedBase}${normalizedPath}`
}

function getHttpErrorMessage(status: number): string {
  if (status === 400) return 'Solicitud incorrecta.'
  if (status === 401) return 'Sesión no iniciada o expirada.'
  if (status === 403) return 'No tienes permisos para realizar esta acción.'
  if (status === 404) return 'Recurso no encontrado.'
  if (status === 503) return 'Servicio temporalmente no disponible.'
  if (status >= 500) return 'Error interno del servidor.'
  return `Error en la comunicación con el servidor (HTTP ${status}).`
}

export function createApiClient(config: ApiClientConfig = {}) {
  const baseUrl = config.baseUrl ?? getDefaultBaseUrl()
  const defaultTimeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS
  const fetchFn = config.fetchImpl ?? fetch

  async function request<T>(
    path: string,
    options: ApiRequestOptions = {},
  ): Promise<T> {
    const {
      method = 'GET',
      body,
      headers = {},
      timeoutMs = defaultTimeoutMs,
      signal: externalSignal,
      credentials = 'same-origin',
    } = options

    if (externalSignal?.aborted) {
      throw new ApiError('Petición cancelada.', { code: 'ABORTED' })
    }

    const controller = new AbortController()
    let timedOut = false

    const onExternalAbort = () => {
      controller.abort()
    }

    externalSignal?.addEventListener('abort', onExternalAbort, { once: true })

    const timeoutId = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, timeoutMs)

    const requestHeaders: Record<string, string> = {
      Accept: 'application/json',
      ...headers,
    }

    const hasJsonBody = body !== undefined && method !== 'GET'
    if (hasJsonBody && !requestHeaders['Content-Type']) {
      requestHeaders['Content-Type'] = 'application/json'
    }

    try {
      const response = await fetchFn(buildUrl(baseUrl, path), {
        method,
        headers: requestHeaders,
        body: hasJsonBody ? JSON.stringify(body) : undefined,
        credentials,
        signal: controller.signal,
      })

      if (!response.ok) {
        throw new ApiError(getHttpErrorMessage(response.status), {
          status: response.status,
          code: 'HTTP_ERROR',
        })
      }

      if (response.status === 204 || response.status === 205) {
        return undefined as T
      }

      const rawText = await response.text()
      if (!rawText.trim()) {
        return undefined as T
      }

      try {
        return JSON.parse(rawText) as T
      } catch {
        throw new ApiError('La respuesta del servidor no es un JSON válido.', {
          status: response.status,
          code: 'INVALID_RESPONSE',
        })
      }
    } catch (error) {
      if (error instanceof ApiError) {
        throw error
      }

      if (timedOut) {
        throw new ApiError('Tiempo de espera agotado al contactar con el servidor.', {
          code: 'TIMEOUT',
        })
      }

      if (
        externalSignal?.aborted ||
        (error instanceof DOMException && error.name === 'AbortError')
      ) {
        throw new ApiError('Petición cancelada.', { code: 'ABORTED' })
      }

      throw new ApiError('No se pudo conectar con el servidor.', {
        code: 'NETWORK_ERROR',
      })
    } finally {
      clearTimeout(timeoutId)
      externalSignal?.removeEventListener('abort', onExternalAbort)
    }
  }

  return {
    request,
    get: <T>(path: string, options?: Omit<ApiRequestOptions, 'method' | 'body'>) =>
      request<T>(path, { ...options, method: 'GET' }),
    post: <T>(
      path: string,
      body?: unknown,
      options?: Omit<ApiRequestOptions, 'method' | 'body'>,
    ) => request<T>(path, { ...options, method: 'POST', body }),
    put: <T>(
      path: string,
      body?: unknown,
      options?: Omit<ApiRequestOptions, 'method' | 'body'>,
    ) => request<T>(path, { ...options, method: 'PUT', body }),
    patch: <T>(
      path: string,
      body?: unknown,
      options?: Omit<ApiRequestOptions, 'method' | 'body'>,
    ) => request<T>(path, { ...options, method: 'PATCH', body }),
    delete: <T>(
      path: string,
      options?: Omit<ApiRequestOptions, 'method' | 'body'>,
    ) => request<T>(path, { ...options, method: 'DELETE' }),
  }
}

export const api = createApiClient()
