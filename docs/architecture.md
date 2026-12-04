# Arquitectura de VoluntaCAAD

Este documento describe la arquitectura técnica actual de **VoluntaCAAD**, la comunicación HTTP entre frontend y backend y el enrutamiento en desarrollo y entornos remotos.

## 1. Visión general del monorepositorio

- **`frontend/`:** Aplicación SPA construida con React, TypeScript y Vite.
- **`backend/`:** API serverless sobre Cloudflare Workers + TypeScript, con base de datos Cloudflare D1 (`DB`).
- **`tests/`:** Pruebas unitarias nativas con Node.js (`node:test`).
- **`shared/`:** Reservado para tipos y utilidades compartidas entre frontend y backend.
- **`docs/`:** Documentación técnica del proyecto.

## 2. Comunicación HTTP y cliente `api.ts`

Toda la comunicación desde el frontend hacia la API utiliza rutas relativas basadas en `VITE_API_BASE_URL=/api` mediante el cliente reutilizable [frontend/src/services/api.ts](../frontend/src/services/api.ts):

- **Transporte:** `fetch` nativo sin librerías externas.
- **Métodos soportados:** `GET`, `POST`, `PUT`, `PATCH` y `DELETE` con tipado genérico.
- **Respuestas:** Soporte para JSON y respuestas sin contenido (`204`, `205` o cuerpo vacío).
- **Gestión de errores:** Clase `ApiError` con mensajes controlados (sin exponer detalles internos) para errores HTTP, fallos de red, timeouts (`10 000 ms` por defecto) y cancelaciones mediante `AbortSignal`.
- **Sesiones futuras:** Configurado con `credentials: 'same-origin'` para compatibilidad con cookies de sesión bajo el mismo origen `/api`.
- **Seguridad:** Sin reintentos automáticos para evitar duplicar operaciones de escritura.

## 3. Diagnóstico de conectividad

El servicio [frontend/src/services/health.ts](../frontend/src/services/health.ts) consulta:

1. `GET /api/health` — Verifica que el Worker responde.
2. `GET /api/health/db` — Solo se evalúa si el backend responde; verifica la conexión con D1 (`SELECT 1`).

Si el backend no responde, la base de datos se muestra como **No verificable** en lugar de afirmar que está caída.

## 4. Proxy local de Vite y enrutamiento en PRE / PRO

### Desarrollo local (DEV)

En [frontend/vite.config.ts](../frontend/vite.config.ts), el servidor de Vite (`http://localhost:5173`) redirige las peticiones `/api/*` hacia el Worker local en `http://127.0.0.1:8787`, conservando la ruta original `/api/*`:

```text
Navegador (http://localhost:5173/api/health)
  └─▶ Proxy Vite (/api -> http://127.0.0.1:8787)
        └─▶ Wrangler / Worker local (http://127.0.0.1:8787/api/health)
              └─▶ D1 local (voluntacaad-dev)
```

> **Importante:** El proxy de Vite es **exclusivamente para desarrollo local**.

### Entornos remotos (PRE y PRO)

En **PRE** (`staging`) y **PRO** (`production`), el navegador recibirá los archivos estáticos compilados del frontend. Por tanto, será obligatorio configurar el alojamiento y enrutamiento en Cloudflare (por ejemplo, Cloudflare Pages/Assets + rutas del Worker o reglas de origen) para que todas las peticiones a `/api/*` bajo el mismo dominio se dirijan al Worker correspondiente (`voluntacaad-pre` o `voluntacaad-pro`).
