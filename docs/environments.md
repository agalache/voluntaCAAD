# Entornos de VoluntaCAAD

Este documento describe la configuración de los tres entornos de **VoluntaCAAD**: **DEV**, **PRE** y **PRO**.

## 1. Finalidad de cada entorno

| Entorno | Identificador (`ENVIRONMENT` / `VITE_APP_ENV`) | Worker | Base de datos D1 | Uso | Datos |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **DEV** | `development` | `voluntacaad-dev` | `voluntacaad-dev` | Desarrollo local exclusivo | Ficticios |
| **PRE** | `staging` | `voluntacaad-pre` | `voluntacaad-pre` | Validación funcional previa | Ficticios |
| **PRO** | `production` | `voluntacaad-pro` | `voluntacaad-pro` | Entorno de producción | Reales |

## 2. Configuración técnica

### Backend (Cloudflare Workers + Wrangler)

La configuración de los tres entornos reside en `backend/wrangler.jsonc`:

- **DEV** utiliza la configuración raíz del fichero (`name: "voluntacaad-dev"`).
- **PRE** se define bajo `env.staging` (`name: "voluntacaad-pre"`).
- **PRO** se define bajo `env.production` (`name: "voluntacaad-pro"`).

En **PRE** y **PRO** la exposición pública directa está desactivada explícitamente mediante:

- `workers_dev: false`
- `preview_urls: false`

De este modo ningún Worker remoto quedará accesible públicamente hasta que se configure su dominio, ruta o control de acceso definitivo.

### Frontend (Vite)

El frontend utiliza los modos de Vite con ficheros públicos de entorno (sin secretos):

- `frontend/.env.development` (modo `development`)
- `frontend/.env.staging` (modo `staging`)
- `frontend/.env.production` (modo `production`)

La comunicación entre frontend y backend se plantea mediante la ruta relativa `/api` (`VITE_API_BASE_URL=/api`), evitando acoplar URLs absolutas en el código compilado. Las herramientas de diagnóstico y catálogo visual (`/dev/diagnostics`, `/dev/design-system`) se cargan únicamente en `DEV` y quedan excluidas de los artefactos `PRE` y `PRO`. Las `10` fotografías públicas autorizadas (`25` archivos WebP en `frontend/src/assets/images/`) están habilitadas en `DEV`, `PRE` y `PRO` (manteniendo fallback institucional si faltan en un clon).

## 3. Variables de entorno

### Backend (`wrangler.jsonc`)

- `ENVIRONMENT`: `"development"` (DEV), `"staging"` (PRE), `"production"` (PRO).
- `DB`: Binding hacia la base de datos D1 correspondiente a cada entorno.

### Frontend (`VITE_*`)

- `VITE_APP_ENV`: `"development"` | `"staging"` | `"production"`.
- `VITE_API_BASE_URL`: `"/api"`.

> **Importante:** Las variables con prefijo `VITE_` se incrustan en el bundle estático del navegador. Nunca deben contener secretos ni credenciales.

## 4. Separación de bases de datos

Cada entorno dispone de una base de datos D1 independiente bajo el mismo binding `DB` y el mismo directorio de migraciones (`backend/migrations/`):

- **DEV:** `voluntacaad-dev` (`database_id: 00000000-0000-0000-0000-000000000000`, uso exclusivamente local).
- **PRE:** `voluntacaad-pre` (`database_id: 11111111-1111-4111-8111-111111111111`, UUID provisional).
- **PRO:** `voluntacaad-pro` (`database_id: 22222222-2222-4222-8222-222222222222`, UUID provisional).

Los identificadores de **PRE** y **PRO** son provisionales y **deben sustituirse** por los `database_id` reales antes de cualquier despliegue o migración remota.

## 5. Gestión futura de credenciales y secretos

- **Desarrollo local (DEV):** Los secretos locales del backend se guardarán en `backend/.dev.vars` (excluido de Git en `.gitignore`). Para variables locales privadas del frontend se usarán `.env.local` o `.env.*.local` (también excluidos de Git).
- **Entornos remotos (PRE y PRO):** Los secretos (por ejemplo, claves de Google OAuth) se gestionarán directamente en Cloudflare mediante `wrangler secret put <NOMBRE> --env staging` y `wrangler secret put <NOMBRE> --env production`.
- Ningún secreto debe almacenarse en `wrangler.jsonc`, `.env.development`, `.env.staging`, `.env.production` ni en el código fuente.

## 6. Recursos pendientes de crear en Cloudflare

Antes del primer despliegue será necesario crear en la cuenta de Cloudflare:

1. Base de datos D1 remota `voluntacaad-pre` (PRE).
2. Base de datos D1 remota `voluntacaad-pro` (PRO).
3. Workers `voluntacaad-pre` y `voluntacaad-pro` (al realizar el primer despliegue).
4. Rutas, dominios personalizados o políticas de acceso (por ejemplo, Cloudflare Access para PRE) cuando se habilite el acceso.

## 7. Requisitos previos al primer despliegue

1. Sustituir los `database_id` provisionales de `env.staging` y `env.production` en `backend/wrangler.jsonc` por los reales generados en Cloudflare.
2. Aplicar las migraciones SQL de `backend/migrations/` sobre la base de datos remota correspondiente.
3. Cargar los secretos de cada entorno mediante `wrangler secret put --env <entorno>`.
4. Configurar las rutas o dominios personalizados y revisar `workers_dev` / `preview_urls` según la política de acceso deseada.
5. Compilar y verificar el frontend en el modo objetivo (`npm run build:pre` o `npm run build:pro`) y ejecutar `npm run typecheck`, `npm run typecheck:backend` y `npm run lint`.

## 8. Despliegue estático actual de la web pública (Cloudflare Pages)

Para la presentación inicial a la junta, la web pública se despliega **exclusivamente como SPA estática** en Cloudflare Pages (sin Worker, sin D1 y sin Pages Functions):

- **Parámetros de build:** Root directory `/`, `NODE_VERSION=24`, build command `npm run build:pre` (`PRE`) o `npm run build:pro` (`PRO`), output directory `frontend/dist`.
- **Fallback SPA:** nativo de Cloudflare Pages (sin `404.html` ni `_redirects`).
- **Cabeceras e indexación:** `frontend/public/_headers` aplica `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, CSP estricta (sin `unsafe-eval` ni `unsafe-inline`), `X-Robots-Tag: noindex, nofollow, noarchive` y caché inmutable solo en `/assets/*`; `frontend/public/robots.txt` desaconseja el rastreo.
- **Control de acceso y verificaciones post-despliegue:** proteger `PRE` y `PRO` (dominio principal y `*.pages.dev`) con **Cloudflare Access**, mantener desactivados Web Analytics automático y Rocket Loader, y verificar cabeceras HTTP reales y rutas directas tras publicar.
