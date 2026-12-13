# Arquitectura de Rutas y Navegación (`React Router`)

> **Estado:** Implementada en la **Tarea 5.3.1** con `react-router-dom@7.18.7` y `BrowserRouter` (sin `HashRouter`, sin rutas privadas ni autenticación todavía).

## 1. Estructura de archivos

- [routePaths.ts](../frontend/src/app/routePaths.ts): constantes `PUBLIC_ROUTES`, `DEV_ROUTES`, `PUBLIC_NAV_ITEMS` (usando `labelKey: TranslationKey` para renderizar `CA`/`ES` desde una única fuente de verdad) y `DEV_ROUTE_TITLES`.
- [navigationHelpers.ts](../frontend/src/app/navigationHelpers.ts) + [NavigationManager.tsx](../frontend/src/app/NavigationManager.tsx): títulos dinámicos (`document.title`) localizados en `CA`/`ES` (`VoluntaCAAD` en `/`, `{{page}} · VoluntaCAAD` en rutas públicas y `Pàgina no trobada` / `Página no encontrada · VoluntaCAAD` en `404`), en un efecto separado del de scroll/anclas/foco para no reiniciar `NAV-001` ni desplazar al cambiar idioma.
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
| `/` | `HomePage` | Implementada (Hero, 4 tarjetas, banda CAAD, CTA contacto) |
| `/voluntariat` | `VolunteeringPage` | Implementada (Hero, actividades, requisitos, proceso, formación, horarios, GPP, FAQ, CTA) |
| `/acollides` | `FosterPage` | Implementada (Hero, significado, proceso, FAQ, CTA) |
| `/socis` | `MembershipPage` | Implementada (Hero, destino, hazte socio, donaciones, materiales, puntos recogida, FAQ, CTA) |
| `/adopcions` | `AdoptionsPage` | Implementada (Hero, compromiso, regla 3-3-3, proceso, FAQ, CTA) |
| `/documents` | `DocumentsPage` | Implementada (`4` documentos en «Próximamente» con `url: null`) |
| `/contacte` | `ContactPage` | Implementada (canales, redes y localización; formulario aplazado no renderizado) |
| `/login` | `LoginPage` | Informativa «Próximamente» (sin autenticación) |
| `*` | `NotFoundPage` | Ruta comodín `404` con enlace a `/` y `/contacte` |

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

Dado que la aplicación utiliza navegación basada en el historial (`BrowserRouter`), en Cloudflare Pages se utiliza el **fallback SPA nativo** (sin `404.html` en `frontend/public/` ni `_redirects` innecesarios), sirviendo `index.html` ante peticiones `GET` de rutas de frontend. Las cabeceras de seguridad, CSP, `X-Robots-Tag` y caché diferenciada se gestionan en `frontend/public/_headers` junto con `frontend/public/robots.txt`.

---

## 5. Futuras rutas privadas y pruebas realizadas

- Las futuras rutas privadas de socio/gestor se definirán tras implementar la autenticación real en fases posteriores.
- **Pruebas automatizadas ([routing.test.ts](../tests/routing.test.ts)):** verificación SSR con `MemoryRouter` de las `8` rutas públicas, `NotFoundPage`, `PublicLayout`, rutas `DEV` habilitadas/deshabilitadas y compatibilidad `/?view=design-system`.
- **Pruebas en navegador `DEV`:** navegación SPA sin recarga, historial atrás/adelante, acceso directo y recarga en las `8` rutas públicas (`/`, `/voluntariat`, `/acollides`, `/socis`, `/adopcions`, `/documents`, `/contacte`, `/login`), ruta `404`, `/dev/diagnostics`, `/dev/design-system`, cabecera refinada `DEC-FE-008` / `UI-002` con indicador inferior rectangular de `3 px` en una única fila desde `768px` (`I18N-001`) y ausencia de desbordamiento horizontal en `320px`–`1920px`.
- **Decisión `HEADER-001` ampliada (Tareas `5.5.6.3` y `5.5.6.3.1`, aprobada visualmente el `06/12/2026` — sustituye las decisiones anteriores de cabecera no sticky y sin reducción dinámica):**
  - [PublicHeader.module.css](../frontend/src/components/layout/PublicHeader/PublicHeader.module.css) aplica `position: sticky; top: 0; z-index: var(--z-sticky)` (`100`) y `box-shadow: var(--shadow-sm)` con fondos opacos y dos estados sobre una única estructura DOM (`data-compact="false"|"true"`): **normal** al inicio (`137 px` en `>= 768 px`, `77–131 px` en móvil) y **compacto** durante el scroll (`69 px` en 1 fila blanca en `>= 80rem` / `1280 px`, `98 px` en 2 filas compactas en `48rem`–`79.99rem` / `768`–`1279 px`, `57 px` en 1 fila en `< 48rem` / `<= 767 px`).
  - [useCompactHeader.ts](../frontend/src/components/layout/PublicHeader/useCompactHeader.ts) detecta el scroll con listener pasivo + `requestAnimationFrame` e histéresis asimétrica (`COMPACT_ENTER_SCROLL_Y = 96`, `COMPACT_EXIT_SCROLL_Y = 24`, banda muerta `72 px` superior a la reducción máxima de `68 px`) y protección de páginas cortas (`COMPACT_MIN_SCROLLABLE_RANGE = 180`), evitando oscilaciones, parpadeos y pérdida de foco.
  - [PublicHeader.tsx](../frontend/src/components/layout/PublicHeader/PublicHeader.tsx) sincroniza `--public-header-offset` en `document.documentElement` mediante `ResizeObserver` sobre `.chrome` (excluyendo el menú móvil desplegado), alimentando `scroll-padding-top: calc(var(--public-header-offset) + var(--space-4))` en [base.css](../frontend/src/styles/base.css) para proteger `NAV-001`, anclas `#hash`, `SkipLink` (`position: fixed; z-index: var(--z-toast)`) y foco por teclado.
  - [MobileNavigation.module.css](../frontend/src/components/layout/MobileNavigation/MobileNavigation.module.css) y [MobileNavigation.tsx](../frontend/src/components/layout/MobileNavigation/MobileNavigation.tsx) mantienen scroll interno (`max-height: calc(100dvh - var(--public-header-offset))`, `overflow-y: auto`, `overscroll-behavior: contain`) y muestran `CA/ES` + `Àrea privada` dentro del menú en estado compacto móvil sin duplicar controles. Zoom al `200%` nativo pendiente de verificación manual fuera del sandbox.
