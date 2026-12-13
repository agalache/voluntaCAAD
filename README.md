# VoluntaCAAD

Plataforma web para la gestión del voluntariado de una protectora de animales.

## Stack tecnológico

- **Frontend:** React + TypeScript + Vite
- **Backend:** Cloudflare Workers + Wrangler
- **Base de datos (local configurado):** Cloudflare D1 (`voluntacaad-dev`, binding `DB`)
- **Autenticación (pendiente):** Google OAuth
- **Almacenamiento multimedia:** Google Drive

## Estructura del monorepositorio

- `frontend/` — Aplicación web (React, TypeScript, Vite)
- `backend/` — API y lógica de servidor (Cloudflare Workers + Wrangler)
- `shared/` — Tipos y utilidades compartidas (pendiente)
- `tests/` — Pruebas unitarias nativas con Node.js (`node:test`)
- `docs/` — Documentación del proyecto ([especificación funcional](docs/functional-specification.md), [modelo de datos](docs/data-model.md), [diccionario de socios](docs/data-model-members.md), [diccionario de perros](docs/data-model-dogs.md), [auditoría, integridad y permisos](docs/data-model-security.md), [datos demo DEV](docs/demo-data.md), [arquitectura](docs/architecture.md), [arquitectura frontend](docs/frontend-architecture.md), [arquitectura de rutas](docs/routing.md), [internacionalización](docs/internationalization.md), [sistema de diseño](docs/design-system.md), [componentes UI](docs/ui-components.md), [análisis de la Home pública](docs/public-home-analysis.md), [recursos gráficos públicos](docs/public-image-assets.md), [entornos DEV, PRE y PRO](docs/environments.md), [seguridad y credenciales](docs/security.md), [deuda técnica](docs/technical-debt.md))

## Requisitos previos

- Node.js 24 (definido en `.nvmrc`)
- npm

Si tu terminal está utilizando otra versión de Node.js (por ejemplo Node.js 18), activa la versión del proyecto desde la raíz antes de instalar o ejecutar comandos:

```bash
nvm use
```

## Instalación y ejecución

Instalar dependencias desde la raíz del monorepositorio:

```bash
npm install
```

Iniciar frontend y backend simultáneamente en local:

```bash
npm run dev:all
```

- Frontend disponible en `http://localhost:5173` (si el puerto está ocupado, Vite fallará explícitamente sin cambiar de puerto).
- Web pública bilingüe (`CA` predeterminado / `ES` persistente, `403` claves por idioma) con las ocho páginas públicas implementadas (`/`, `/voluntariat`, `/acollides`, `/socis`, `/adopcions`, `/documents`, `/contacte` y `/login` informativo «Próximamente»), cabecera persistente adaptativa (`HEADER-001`), pie de página blanco (`FOOT-010`/`FOOT-011`), `10` fotografías autorizadas (`25` WebP habilitados en `DEV`, `PRE` y `PRO`) y página `404` definitiva. *(El formulario de contacto permanece aplazado y el área privada aún no requiere autenticación).*
- Diagnóstico técnico del sistema (exclusivo DEV, excluido de PRE/PRO): `http://localhost:5173/dev/diagnostics`.
- Catálogo visual interactivo del sistema de diseño (exclusivo DEV, excluido de PRE/PRO): `http://localhost:5173/dev/design-system` (incluye `15` secciones: tokens, componentes UI, layout/contenedores y formatos localizados).
- Backend disponible en `http://localhost:8787`.
- Para detener ambos servidores a la vez, pulsar `Ctrl+C` en la terminal.

Iniciar únicamente el servidor de desarrollo del frontend:

```bash
npm run dev
```

Iniciar únicamente el servidor de desarrollo del backend (puerto `8787`):

```bash
npm run dev:backend
```

Comprobar tipos de TypeScript del backend y ejecutar linters (`ESLint` y `Stylelint`):

```bash
npm run typecheck:backend
npm run lint
npm run lint:css
npm run lint:all
```

*(Nota: `npm run lint:css` ejecuta Stylelint sobre `frontend/src/**/*.css` junto con `scripts/check-css-policy.mjs` para verificar la ausencia de `!important`, `stylelint-disable`, estilos inline estáticos en TSX y colores hex literales fuera de `tokens.css`.)*

Ejecutar pruebas unitarias (Node.js nativo):

```bash
npm test
```

### Base de datos D1 local

La base de datos local `voluntacaad-dev` está configurada en `backend/wrangler.jsonc` con el binding `DB` y un `database_id` provisional exclusivo para desarrollo local. Las migraciones SQL se almacenan en `backend/migrations/`.

Aplicar migraciones pendientes en local:

```bash
npm run db:migrate:local
```

Listar el estado de las migraciones locales:

```bash
npm run db:migrations:list:local
```

Cargar los datos iniciales de configuración en local (`backend/seeds/initial_configuration.sql`, idempotente):

```bash
npm run db:seed:local
```

Gestionar de forma segura los datos de demostración exclusivamente en D1 DEV local (`voluntacaad-dev`):

```bash
npm run db:demo:status
npm run db:demo:load -- --dry-run
npm run db:demo:load -- --confirm
npm run db:demo:clean
npm run db:demo:clean -- --execute --confirm
```

Consultar tablas, catálogo inicial y cuotas en D1 local:

```bash
npm run db:query:local --workspace=backend -- "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name;"
npm run db:query:local --workspace=backend -- "SELECT code, name_es, name_ca, is_enabled FROM volunteer_activities ORDER BY display_order;"
npm run db:query:local --workspace=backend -- "SELECT year, amount_cents, created_by FROM membership_fees ORDER BY year;"
```

Comprobar conectividad con D1 (con el backend en ejecución):

- `GET http://localhost:8787/api/health`
- `GET http://localhost:8787/api/health/db`

Compilar para producción (PRO):

```bash
npm run build
```

Compilar el frontend por entorno:

```bash
npm run build:dev
npm run build:pre
npm run build:pro
```

Ejecutar ESLint:

```bash
npm run lint
```

Comprobar tipos de TypeScript:

```bash
npm run typecheck
```

## Despliegue estático en Cloudflare Pages (presentación a la junta)

- **Alcance:** despliegue exclusivamente estático del frontend (`frontend/dist`), sin Worker, D1 ni Pages Functions.
- **Configuración:** raíz del monorepo (`/`), Node.js `24`, comando `npm run build:pre` (`PRE`) o `npm run build:pro` (`PRO`) y fallback SPA nativo de Cloudflare Pages (sin `404.html`).
- **Seguridad y acceso:** cabeceras HTTP, CSP estricta y `X-Robots-Tag: noindex, nofollow, noarchive` en [frontend/public/_headers](frontend/public/_headers) junto con [frontend/public/robots.txt](frontend/public/robots.txt); `PRE` y `PRO` restringidos mediante **Cloudflare Access** hasta la apertura pública definitiva. Más detalle en [docs/environments.md](docs/environments.md).
