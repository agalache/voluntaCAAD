# Validación Técnica y Funcional — Fase 5.3 (Arquitectura y Navegación Pública)

- **Fecha de consolidación:** `05/12/2026`
- **Alcance:** Tareas `5.3.1` a `5.3.7.1`, correcciones `FOOT-001` a `FOOT-008` y resolución de `NAV-001` (arquitectura de rutas con `React Router`, `PublicLayout` y contenedores, `PublicHeader` + `PublicNavigation`, `MobileNavigation`, `PublicFooter`, `NotFoundPage` y `NavigationManager`).
- **Conclusión global:** **SUPERADO** (cero incidencias bloqueantes; `NAV-001` resuelta y verificada; `PublicHeader`, `PublicNavigation`, `MobileNavigation`, `PublicFooter` con `FOOT-001` a `FOOT-009` y `NotFoundPage` aprobados visualmente el `05/12/2026`; repositorio listo para el commit de cierre `5.3.8`).

---

## 1. Aprobaciones consolidadas (`05/12/2026`)

Es necesario distinguir entre la aprobación visual manual de la responsable del proyecto, las pruebas automatizadas y las comprobaciones reales en navegador:

| Elemento | Tipo de validación | Estado |
|---|---|---|
| `PublicHeader` (escritorio dos niveles, logotipo oficial, botón `Àrea privada`) | Aprobación visual manual (`05/12/2026`) | **SUPERADO** |
| `PublicNavigation` (navegación horizontal escritorio, indicador activo) | Aprobación visual manual (`05/12/2026`) | **SUPERADO** |
| `MobileNavigation` (hamburguesa `< 48rem`, cierre accesible, responsive) | Aprobación visual manual (`05/12/2026`) | **SUPERADO** |
| `PublicFooter` y correcciones `FOOT-001` a `FOOT-009` | Aprobación visual manual (`05/12/2026`) | **SUPERADO** |
| `NotFoundPage` (código `404`, textos aprobados, acciones a `/` y `/contacte`) | Aprobación visual manual (`05/12/2026`) | **SUPERADO** |
| Auditoría WCAG 2.2 AA integral de toda la aplicación futura | Auditoría futura | **NO APLICABLE** en Fase `5.3` |

---

## 2. Arquitectura, rutas y componentes

- **Arquitectura frontend (`frontend/src/`):** **SUPERADO** — Separación limpia entre `app/` (`router.tsx`, `routePaths.ts`, `NavigationManager.tsx`, `navigationHelpers.ts`), `layouts/` (`PublicLayout`), `components/layout/`, `components/ui/`, `pages/public/` (`publicPagesContent.ts` y vistas provisionales + `NotFoundPage`), `dev/`, `styles/`, `services/` y `types/`. Sin dependencias circulares, sin código muerto, sin autenticación simulada, sin lógica de negocio prematura, sin i18n implementada ni datos privados.
- **Inventario de rutas públicas (`8`) + `404` + `DEV` (`2`):** **SUPERADO** — Todas las URLs públicas en catalán (`/`, `/voluntariat`, `/acollides`, `/socis`, `/adopcions`, `/documents`, `/contacte`, `/login`), comodín `*` (`NotFoundPage` conservando la URL solicitada), rutas `DEV` (`/dev/diagnostics`, `/dev/design-system`) y redirección temporal `/?view=design-system` -> `/dev/design-system` solo en `DEV`.
  - *Nota HTTP vs SPA:* en navegador DEV/preview SPA las rutas desconocidas se sirven mediante fallback de `index.html` (HTTP `200`) y muestran la vista semántica `404` de React (`NotFoundPage`). No existe HTTP `404` de servidor hasta configurar reglas específicas en despliegue.
- **Componentes UI (`14`) y estructurales (`7`):** **SUPERADO** — Verificados `Logo`, `Button`, `Card`, `Badge`, `SectionHeading`, `FormField`, `Input`, `Select`, `Textarea`, `Checkbox`, `Alert`, `LoadingState`, `EmptyState`, `ErrorState`, más `Container` (`public`: `72rem`, `reading`: `46rem`, `fluid`), `PageSection`, `SkipLink`, `PublicHeader`, `PublicNavigation`, `MobileNavigation` y `PublicFooter`. Sin regresiones en los `14` componentes UI y preparados para futura i18n (`5.4`) y modo sénior.

---

## 3. Comportamiento de navegación, scroll, foco y anclas

- **Títulos dinámicos (`document.title`):** **SUPERADO** — Actualizados por ruta pública, `NotFoundPage` (`Pàgina no trobada · VoluntaCAAD`) y rutas `DEV`.
- **Gestión de foco y `SkipLink`:** **SUPERADO** — `SkipLink` es el primer punto de tabulación en `/` (`Saltar al contingut principal` -> `#main-content`), y al cambiar de ruta `PUSH`/`REPLACE` el foco pasa a `#main-content` con `{ preventScroll: true }`. En `MobileNavigation`, al pulsar `Escape`, el foco regresa al botón hamburguesa; al cerrar por navegación o cambio a escritorio no queda foco en enlaces ocultos.
- **Scroll en navegación y restauración `POP` (`ScrollPositionStore`, límite `50` en memoria, sin `localStorage`/`sessionStorage`):**
  - *Escenario A/D (nueva página pública):* **SUPERADO** — De `/` (`scrollY = 454.5` en `390x480`) a `/voluntariat`, `scrollY = 0`.
  - *Escenario B/C (atrás/adelante SPA en públicas y `DEV`):* **SUPERADO** — `/` -> `/voluntariat` -> Atrás restaura `scrollY = 454.5`; Adelante vuelve a `scrollY = 0`. En `/dev/design-system` (`scrollY = 700`) -> Atrás a `/dev/diagnostics` -> Adelante restaura `scrollY = 700`.
  - *Escenario E (misma ruta / cambio de hash):* **SUPERADO** — Navegar a `#sec-botones` desde arriba desplaza a `scrollY = 6247.5` (`Atrás` vuelve a `0`, `Adelante` restaura `6247.5`); navegar a `#inexistent` conserva la posición sin reseteos innecesarios.
- **Navegación por anclas en carga diferida (`NAV-001`):** **SUPERADO** — Resuelta mediante `observeAnchorScroll` en [navigationHelpers.ts](../../frontend/src/app/navigationHelpers.ts) y [NavigationManager.tsx](../../frontend/src/app/NavigationManager.tsx): comprueba primero si el elemento existe en `requestAnimationFrame`; si aún no está montado (`React.lazy` + `<Suspense>`), observa `#root`/`document.body` con `MutationObserver` y se desconecta de inmediato al encontrar el destino, al cambiar de ruta, al desmontar, ante interacción manual del usuario (`wheel`, `touchstart`, `keydown` de scroll) o al superar el límite de seguridad de `5000ms` (sin `setTimeout` de sincronización).
  - *Mediciones reales en navegador DEV:* acceso directo en frío a `/dev/design-system#sec-botones` (`scrollY = 6247.5`, `y = 24`), `#sec-formularios` (`scrollY = 8123.5`, `y = 24`), `#sec-layout-contenidors` (`scrollY = 10370`, `y = 24`); recarga de `#sec-formularios` (`scrollY = 8123.5`, `y = 24`); clic en índice `#sec-layout-contenidors` (`scrollY = 10370`, `y = 24`); ancla inexistente `#inexistent` (`scrollY = 0`, `0` errores). *Limitaciones de entorno:* la navegación SPA en frío desde `/` (sin enlace en `/` hacia `/dev/design-system` y sin `page.evaluate` en sandbox) y el hash malformado `#%E0%A4%A` (bloqueado por política de `webview_browser`) no pudieron ejecutarse en el navegador sandbox, quedando cubiertos mediante `decodeHashId` (con `try/catch`) y `3` pruebas unitarias de regresión en [routing.test.ts](../../tests/routing.test.ts).

---

## 4. Validación visual, responsive, footer y accesibilidad

- **Breakpoint de cabecera (`48rem` / `768px`):** **SUPERADO** — En `767px` se muestra botón hamburguesa; en `768px` y `769px` se muestra navegación horizontal de escritorio.
- **Menú móvil (`390x844`):** **SUPERADO** — Estado inicial cerrado (`aria-expanded="false"`), apertura por botón, cierre por botón, `Escape`, clic exterior, clic en ruta, clic en logotipo y cierre automático al ampliar a escritorio (`1024px`) manteniendo estado cerrado al regresar a `390px`.
- **`PublicFooter` y `FOOT-001` a `FOOT-009`:** **SUPERADO** (aprobación visual manual `05/12/2026`) — Encabezados `Col·labora` e `Informació` a `14px` (`--text-sm`) en negrita (`8px` hasta la lista); enlaces de `12px` (`--text-xs`), peso `400`, color `--color-text-muted` (`#78675a`, contraste `4.57:1` sobre `#f1ebe5`), `line-height: 1.333` (`~16px`), sin subrayado permanente, con subrayado en `:hover` y `:focus-visible`, `min-height: 1.5rem` (`24px`), `gap: 0` (eliminado el salto de caja de línea en `li` mediante `display: flex`), `2` columnas de enlaces en móvil y `3` en escritorio (`FOOT-008` alineada con `Àrea privada`), altura total de `237.5px` (`1440px`/`768px`), `376.5px` (`390px`/`375px`) y `404px` (`320px`), copyright dinámico `© 2026 VoluntaCAAD` centrado en móvil e izquierdo en escritorio, sin enlaces `#` ni datos inventados (`Donacions` apunta provisionalmente a `/socis`). Excepción local de objetivos táctiles de `24px` (`>= 51.09×24px`, WCAG 2.2 AA 2.5.8) documentada exclusivamente para el footer (manteniendo `--touch-target-min: 44px` en el resto de la app).
- **Responsive integral (`320px` a `1920px` + `667x375` horizontal):** **SUPERADO** — Cero desbordamiento horizontal en `/` y `/ruta-inexistent` en los `13` viewports comprobados (`320`, `375`, `390`, `414`, `640`, `767`, `768`, `769`, `1024`, `1280`, `1440`, `1920` y `667x375`).
- **Accesibilidad técnica, zoom y movimiento reducido:**
  - Teclado (`Tab`, `Enter`, `Escape`), `SkipLink`, `:focus-visible`, semántica HTML (`header`, `nav`, `main`, `footer`) y contraste de tokens: **SUPERADO**.
  - `prefers-reduced-motion: reduce`: revisado en [accessibility.css](../../frontend/src/styles/accessibility.css) (**SUPERADO en código**); emulación en navegador sandbox **PENDIENTE** por limitación del entorno de navegador automatizado.
  - Zoom al `200%` sobre la arquitectura completa: **PENDIENTE** de comprobación manual (solo validado previamente sobre el sistema de diseño en `5.2`).

---

## 5. Resultados técnicos, entornos, seguridad, privacidad y D1

| Comprobación | Tipo | Resultado |
|---|---|---|
| `npm test` (`79` pruebas / `18` suites) | Automatizada | **SUPERADO** (`0` fallos) |
| `node --test local-data/tests/demo-dogs-integration.test.ts` (`3` pruebas) | Automatizada (privada) | **SUPERADO** (`0` fallos) |
| `npm run typecheck` y `npm run typecheck:backend` | Automatizada | **SUPERADO** (`0` errores) |
| `npm run lint` (`ESLint`), `npm run lint:css` (`Stylelint` + `check-css-policy.mjs`), `npm run lint:all` | Automatizada | **SUPERADO** (`0` errores, `0` warnings, `0` incumplimientos) |
| `npm run build`, `build:dev`, `build:pre`, `build:pro` | Automatizada | **SUPERADO** (`90` módulos, sin chunks DEV en PRE/PRO) |
| `git diff --check` | Automatizada | **SUPERADO** (código `0`) |
| `DEV` navegador (`http://localhost:5173/`, `14` secciones catálogo, `GET /api/health` y `/api/health/db` `HTTP 200`) | Navegador DEV + API | **SUPERADO** (`0` errores consola) |
| `PRE` y `PRO` servidos localmente (`vite preview` en `http://127.0.0.1:4173/`) | Navegador local | **SUPERADO** (`0` errores consola; `/dev/*` muestran `NotFoundPage`; `/?view=design-system` muestra `HomePage`) |
| Despliegue remoto y fallback SPA en Cloudflare | Remoto | **PENDIENTE** (no realizado en Fase `5.3`) |
| `npm audit --omit=dev` | Seguridad | **SUPERADO** (`0` vulnerabilidades) |
| `npm audit` completo | Seguridad | **PENDIENTE (NO BLOQUEANTE)** — `3` vulnerabilidades altas en `SEC-001` (`wrangler` → `miniflare` → `ws`) |
| Privacidad y exclusiones (`local-data/`, `frontend/dist/`, `node_modules/`) | Auditoría | **SUPERADO** (cero datos personales, DNI, secretos ni rutas personales en archivos de `5.3`) |
| Estado de D1 DEV (`npm run db:demo:status`) | Base de datos local | **SUPERADO** (`949` registros intactos, `B. Demo completamente cargada`) |
