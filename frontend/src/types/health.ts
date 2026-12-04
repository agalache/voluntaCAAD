export interface BackendHealthResponse {
  status: 'ok'
  application: string
  environment: string
  timestamp: string
}

export interface DatabaseHealthResponse {
  status: 'ok'
  database: 'connected'
  environment: string
  timestamp: string
}
