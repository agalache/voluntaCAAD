import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ApiError, createApiClient } from '../frontend/src/services/api.ts'

describe('Cliente HTTP (frontend/src/services/api.ts)', () => {
  it('procesa correctamente una respuesta JSON 200', async () => {
    const mockFetch: typeof fetch = async (input, init) => {
      assert.equal(input, '/api/health')
      assert.equal(init?.method, 'GET')
      assert.equal(init?.credentials, 'same-origin')

      return new Response(
        JSON.stringify({ status: 'ok', application: 'VoluntaCAAD' }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        },
      )
    }

    const client = createApiClient({ baseUrl: '/api', fetchImpl: mockFetch })
    const data = await client.get<{ status: string; application: string }>(
      '/health',
    )

    assert.deepEqual(data, { status: 'ok', application: 'VoluntaCAAD' })
  })

  it('gestiona un error HTTP 404 con mensaje controlado', async () => {
    const mockFetch: typeof fetch = async () =>
      new Response(JSON.stringify({ error: 'Not Found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      })

    const client = createApiClient({ baseUrl: '/api', fetchImpl: mockFetch })

    await assert.rejects(
      () => client.get('/missing'),
      (error: unknown) => {
        assert.ok(error instanceof ApiError)
        assert.equal(error.status, 404)
        assert.equal(error.code, 'HTTP_ERROR')
        assert.equal(error.message, 'Recurso no encontrado.')
        return true
      },
    )
  })

  it('gestiona un error HTTP 503 con mensaje controlado', async () => {
    const mockFetch: typeof fetch = async () =>
      new Response(JSON.stringify({ status: 'error' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      })

    const client = createApiClient({ baseUrl: '/api', fetchImpl: mockFetch })

    await assert.rejects(
      () => client.get('/health/db'),
      (error: unknown) => {
        assert.ok(error instanceof ApiError)
        assert.equal(error.status, 503)
        assert.equal(error.code, 'HTTP_ERROR')
        assert.equal(error.message, 'Servicio temporalmente no disponible.')
        return true
      },
    )
  })

  it('gestiona errores de conectividad', async () => {
    const mockFetch: typeof fetch = async () => {
      throw new TypeError('fetch failed')
    }

    const client = createApiClient({ baseUrl: '/api', fetchImpl: mockFetch })

    await assert.rejects(
      () => client.get('/health'),
      (error: unknown) => {
        assert.ok(error instanceof ApiError)
        assert.equal(error.status, null)
        assert.equal(error.code, 'NETWORK_ERROR')
        assert.equal(error.isNetworkError, true)
        assert.equal(error.message, 'No se pudo conectar con el servidor.')
        return true
      },
    )
  })

  it('gestiona el timeout configurado', async () => {
    const mockFetch: typeof fetch = (_input, init) =>
      new Promise((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new DOMException('The operation was aborted.', 'AbortError'))
        })
      })

    const client = createApiClient({
      baseUrl: '/api',
      timeoutMs: 30,
      fetchImpl: mockFetch,
    })

    await assert.rejects(
      () => client.get('/health'),
      (error: unknown) => {
        assert.ok(error instanceof ApiError)
        assert.equal(error.code, 'TIMEOUT')
        assert.equal(error.isTimeout, true)
        return true
      },
    )
  })

  it('gestiona respuestas sin contenido (204 No Content)', async () => {
    const mockFetch: typeof fetch = async (_input, init) => {
      assert.equal(init?.method, 'DELETE')
      return new Response(null, { status: 204 })
    }

    const client = createApiClient({ baseUrl: '/api', fetchImpl: mockFetch })
    const result = await client.delete<void>('/items/1')

    assert.equal(result, undefined)
  })
})
