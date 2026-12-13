# Seguridad y gestión de credenciales en VoluntaCAAD

Este documento recoge las normas básicas de seguridad para el desarrollo, la configuración de entornos y el control de versiones de **VoluntaCAAD**.

## 1. Principios generales

- **Nunca subir secretos al repositorio:** Queda prohibido incluir contraseñas, tokens, claves privadas, certificados, secretos OAuth o datos personales reales en el código fuente, en `wrangler.jsonc` o en los ficheros `.env.*` versionados.
- **Mínima exposición:** Los Workers de **PRE** (`voluntacaad-pre`) y **PRO** (`voluntacaad-pro`) mantienen `workers_dev: false` y `preview_urls: false` hasta que se configuren sus rutas y controles de acceso definitivos.
- **Respuestas de error seguras:** Los endpoints del backend no deben exponer trazas internas, consultas SQL ni detalles de configuración en sus respuestas HTTP.

## 2. Variables públicas frente a variables privadas (secretos)

### Frontend (variables públicas `VITE_*`)

- Todas las variables con prefijo `VITE_` se incrustan en el código JavaScript compilado para el navegador.
- Los ficheros versionados `frontend/.env.development`, `frontend/.env.staging` y `frontend/.env.production` **solo** pueden contener configuración pública no sensible (`VITE_APP_ENV`, `VITE_API_BASE_URL`).
- Cualquier variable local de uso exclusivo del desarrollador debe ir en `.env.local` o `.env.*.local`, ambos excluidos en `.gitignore`.

### Backend (variables y secretos)

- **Configuración pública por entorno:** Se define en `vars` dentro de `backend/wrangler.jsonc` (por ejemplo, `ENVIRONMENT`).
- **Secretos en local (DEV):** Se definen en `backend/.dev.vars` (excluido de Git), tomando como referencia la plantilla [backend/.dev.vars.example](../backend/.dev.vars.example).
- **Secretos en remoto (PRE y PRO):** Se cargan directamente en Cloudflare mediante:
  - `wrangler secret put <NOMBRE> --env staging`
  - `wrangler secret put <NOMBRE> --env production`

## 3. Separación de entornos y bases de datos

- **DEV:** Ejecución exclusivamente local (`voluntacaad-dev`), datos ficticios y almacenamiento local en `.wrangler/` (excluido de Git).
- **PRE:** Entorno de validación (`voluntacaad-pre`), base de datos independiente y datos ficticios.
- **PRO:** Entorno de producción (`voluntacaad-pro`), base de datos independiente y datos reales protegidos.

## 4. Exclusiones en Git (`.gitignore`)

El repositorio excluye explícitamente:
- Dependencias (`node_modules/`), compilaciones (`dist/`, `build/`) y cachés (`.vite/`, `.eslintcache`).
- Almacenamiento local de Wrangler y bases de datos SQLite (`.wrangler/`, `*.sqlite*`, `*.db*`).
- Ficheros de secretos y variables privadas (`.env`, `.env.local`, `.env.*.local`, `.dev.vars`, `.dev.vars.*`, `*.pem`, `*.key`, `*.crt`, `*.p12`, `*.pfx`, `credentials*.json`, `service-account*.json`).
- Datos locales, capturas de validación y fotografías privadas pendientes de revisión definitiva para publicación (`local-data/`, `frontend/src/assets/images/home/*.webp`).
- Únicamente se permite versionar los tres ficheros públicos de Vite dentro de `frontend/` y las plantillas `.example`.

## 5. Gestión de dependencias y auditoría de vulnerabilidades

- Se priorizan actualizaciones oficiales mínimas compatibles con Node.js 24, evitando `npm audit fix --force` y `overrides` no justificados.
- **SEC-001 resuelta (`13/12/2026`):** Actualizado `wrangler` en `backend` de `4.170.0` a `4.171.0` (`miniflare@5.20261201.0-beta`, `ws@8.23.1`), corrigiendo `GHSA-37g9-w4hg-h9qr` (`CVE-2026-140009`) y dejando `npm audit` con **`0` vulnerabilidades** tanto en producción como en desarrollo.

## 6. Comprobaciones previas a cada commit

1. Ejecutar `git status` para revisar todos los ficheros modificados o sin seguimiento.
2. Confirmar que no aparecen ficheros `.dev.vars`, `.env.local`, bases de datos locales ni credenciales.
3. Verificar con `npm run typecheck`, `npm run typecheck:backend`, `npm run lint` y `npm audit` que el proyecto compila sin errores ni vulnerabilidades abiertas.
