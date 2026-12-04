import { handleDatabaseHealthCheck, handleHealthCheck } from './routes/health'

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (request.method === 'GET' && url.pathname === '/api/health') {
      return handleHealthCheck(env)
    }

    if (request.method === 'GET' && url.pathname === '/api/health/db') {
      return handleDatabaseHealthCheck(env)
    }

    return Response.json(
      {
        error: 'Not Found',
        path: url.pathname,
      },
      { status: 404 },
    )
  },
} satisfies ExportedHandler<Env>
