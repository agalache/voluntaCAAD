# Arquitectura de Rutas y Navegación (`React Router`)

> **Estado:** Implementada en la **Tarea 5.3.1** con `react-router-dom@7.18.7` y `BrowserRouter` (sin `HashRouter`, sin rutas privadas ni autenticación todavía).

## 1. Estructura de archivos

- [routePaths.ts](../frontend/src/app/routePaths.ts): constantes `PUBLIC_ROUTES`, `DEV_ROUTES`, `PUBLIC_NAV_ITEMS`, `PUBLIC_ROUTE_TITLES`, `DEV_ROUTE_TITLES` y `NOT_FOUND_PAGE_TITLE`.
- [navigationHelpers.ts](../frontend/src/app/navigationHelpers.ts) + [NavigationManager.tsx](../frontend/src/app/NavigationManager.tsx): títulos dinámicos (`document.title`), gestión de scroll (`PUSH`/`REPLACE` al inicio, `POP` con restauración acotada en memoria mediante `ScrollPositionStore`), desplazamiento por anclas (`#seccion`) con observador acotado `observeAnchorScroll` para rutas con carga diferida (`NAV-001`, desconexión automática al encontrar destino, cambio de ruta, interacción manual o límite `5000ms`), y foco accesible (`#main-content` con `preventScroll: true` sin interferir en historial ni cambios de ancla).
- [router.tsx](../frontend/src/app/router.tsx): definición centralizada de `AppRoutes`, `NavigationManager`, carga perezosa condicional de herramientas `DEV` y redirección temporal de compatibilidad.
- [main.tsx](../frontend/src/main.tsx): montaje de la aplicación con `BrowserRouter`.
- [PublicLayout.tsx](../frontend/src/layouts/PublicLayout.tsx) + [PublicLayout.module.css](../frontend/src/layouts/PublicLayout.module.css): estructura semántica común (`SkipLink` hacia `#main-content`, `<PublicHeader />` de dos niveles con `<PublicNavigation />`, `<main id="main-content" tabIndex={-1}>` con `flex: 1` sin ancho máximo restrictivo y `<PublicFooter />` en flujo normal).
- `frontend/src/components/layout/`: componentes estructurales `Container`, `PageSection`, `SkipLink`, `PublicHeader`, `PublicNavigation`, `MobileNavigation` (bajo `48rem` / `768px`) y `PublicFooter` reutilizados por `PublicLayout` y las páginas públicas.
- **Donaciones en footer:** enlaza provisionalmente a `/socis` (sin ruta `/donacions` ni ancla inexistente); en `5.7` podrá actualizarse a `/socis#donacions`.
- `frontend/src/pages/public/`: ocho páginas públicas provisionales + página definitiva `NotFoundPage` ([NotFoundPage.tsx](../frontend/src/pages/public/NotFoundPage.tsx) + [NotFoundPage.module.css](../frontend/src/pages/public/NotFoundPage.module.css)) con código `404` decorativo (`aria-hidden="true"`), encabezado `No hem trobat aquesta pàgina`, mensaje amable y acciones `<Link>` a `/` y `/contacte` (textos centralizados en [publicPagesContent.ts](../frontend/src/pages/public/publicPagesContent.ts) preparados para i18n).
- **Rutas desconocidas y HTTP 404 vs vista 404:** cualquier ruta inexistente conserva su URL en la barra del navegador y muestra `NotFoundPage` sin redirigir a `/`. En despliegue SPA con fallback en Cloudflare (`index.html` servido con HTTP `200`), el estado `404` es visual/semántico en cliente y no equivale a un código HTTP `404` de servidor.

---

## 2. Inventario de rutas públicas

Todas las URLs públicas permanecen fijas en catalán (`DEC-FE-001`), sin duplicación por idioma:

| Ruta | Componente | Estado |
|---|---|---|
| `/` | `HomePage` | Provisional (sustituye al diagnóstico en la raíz) |
| `/voluntariat` | `VolunteeringPage` | Provisional |
| `/acollides` | `FosterPage` | Provisional |
| `/socis` | `MembershipPage` | Provisional |
| `/adopcions` | `AdoptionsPage` | Provisional |
| `/documents` | `DocumentsPage` | Provisional |
| `/contacte` | `ContactPage` | Provisional |
| `/login` | `LoginPage` | Provisional (sin autenticación todavía) |
| `*` | `NotFoundPage` | Ruta comodín `404` con enlace a `/` |

---

## 3. Rutas exclusivas de desarrollo (`DEV`)

Registradas únicamente cuando `import.meta.env.DEV` es verdadero y `VITE_APP_ENV === 'development'` ([devView.ts](../frontend/src/dev/design-system/devView.ts)), mediante `lazy(() => import(...))`:

- `/dev/diagnostics` → [DiagnosticsPage.tsx](../frontend/src/dev/diagnostics/DiagnosticsPage.tsx) (pantalla de diagnóstico técnico reubicada desde `App.tsx`, consumiendo `GET /api/health` y `GET /api/health/db`).
- `/dev/design-system` → [DesignSystemPage.tsx](../frontend/src/dev/design-system/DesignSystemPage.tsx) (catálogo visual de `13` secciones con enlace de vuelta a `/dev/diagnostics`).
- **Compatibilidad temporal:** `/?view=design-system` redirige en `DEV` mediante `<Navigate to="/dev/design-system" replace />`. En `PRE` y `PRO` ignora el parámetro y muestra `HomePage`.

### Exclusión en builds `PRE` y `PRO`
Al usar `import.meta.env.DEV` en `router.tsx`, Vite elimina el código muerto en `build:pre` y `build:pro`: no se emiten chunks ni textos identificativos de `DiagnosticsPage` ni `DesignSystemPage`, y cualquier acceso a `/dev/diagnostics` o `/dev/design-system` cae en `NotFoundPage`.

---

## 4. Requisitos de fallback SPA para despliegue futuro (Cloudflare)

Dado que la aplicación utiliza navegación basada en el historial (`BrowserRouter`), cuando se despliegue en Cloudflare (Pages o Workers Assets) en fases posteriores será necesario configurar un **fallback SPA** para servir `index.html` ante peticiones `GET` de rutas de frontend que no correspondan a ficheros estáticos ni a `/api/*` (por ejemplo, `not_found_handling: "single-page-application"` en `wrangler.jsonc` o regla equivalente en Cloudflare Pages), de modo que el acceso directo o la recarga en `/voluntariat`, `/login`, etc. funcionen en `PRE`/`PRO`.

> Nota: este fallback todavía no se ha probado ni desplegado en infraestructura remota `PRE` o `PRO`.

---

## 5. Futuras rutas privadas y pruebas realizadas

- Las futuras rutas privadas de socio/gestor se definirán tras implementar la autenticación real en fases posteriores.
- **Pruebas automatizadas ([routing.test.ts](../tests/routing.test.ts)):** verificación SSR con `MemoryRouter` de las `8` rutas públicas, `NotFoundPage`, `PublicLayout`, rutas `DEV` habilitadas/deshabilitadas y compatibilidad `/?view=design-system`.
- **Pruebas en navegador `DEV`:** navegación SPA sin recarga, historial atrás/adelante, acceso directo y recarga en `/voluntariat` y `/login`, ruta `404`, `/dev/diagnostics`, `/dev/design-system`, redirección desde `/?view=design-system` y ausencia de desbordamiento horizontal en `320px`, `375px`, `768px` y `1440px`.
- **Limitaciones pendientes:** el layout público definitivo (`PublicHeader`, `PublicNavigation`, `PublicFooter`) se implementará en la tarea `5.3.2` y la internacionalización `ca`/`es` en la fase `5.4`.
