# Validación integral — Fase 5.4: Internacionalización en catalán y castellano (CA/ES)

**Fecha:** 06/12/2026
**Tarea:** `5.4.9` — Auditoría y validación integral (base sobre commit `9e670be`)
**Dictamen:** **LISTO PARA CIERRE `5.4.10`** (`SÍ`)

---

## 1. Resumen ejecutivo

La implementación de internacionalización (`5.4.1`–`5.4.8`) supera la auditoría integral `5.4.9` tras resolver las cuatro incidencias técnicas abiertas (`I18N-003`, `I18N-004`, `I18N-005` y `I18N-006`):

- **Pruebas automatizadas:** `108/108` pruebas generales superadas en `24` suites (`0` fallos, `0` omitidas) + `3/3` pruebas privadas de integración D1 superadas.
- **Calidad estática y CSS:** `0` errores en `typecheck` (frontend y backend), `eslint`, `stylelint` y `check-css-policy.mjs`, y `git diff --check` limpio.
- **Builds multi-entorno (`build`, `build:dev`, `build:pre`, `build:pro`):** `4/4` compilados correctamente (`102` módulos); en `PRE` y `PRO` el bundle es `287.29 kB` JS (`90.49 kB` gzip) y `20.76 kB` CSS (`3.93 kB` gzip), sin páginas ni secciones `DEV` (`DesignSystemPage`, `DiagnosticsPage`, `LocalizedFormatsSection`: `0` apariciones).
- **Auditoría en navegador:** verificada en **DEV** (`http://localhost:5173/`), **PRO preview** (`http://127.0.0.1:4173/`) y **PRE preview** (`http://127.0.0.1:4173/`) con `0` errores de consola y `0` fallos HTTP en rutas públicas, `404`, persistencia tras recarga y aislamiento de herramientas `DEV`.
- **D1 local y backend:** `949` registros funcionales íntegros (`PRAGMA foreign_key_check` sin incidencias), `/api/health` y `/api/health/db` operativos (`status: "ok"`).

---

## 2. Estado de incidencias técnicas

| Código | Descripción | Estado en 5.4.9 | Resolución aplicada |
| --- | --- | --- | --- |
| `I18N-001` | Salto a segunda fila de `Contacto` en `768px`–`769px` (`ES`) | **Cerrada** (aprobada en `5.4.6.1`) | Ajuste de `gap` y `padding-inline` entre `48rem` y `64rem` en `PublicNavigation.module.css`; cabecera estable en `132px` y navegación en `50px` (1 fila). |
| `I18N-002` | Subtítulo institucional de `2` líneas (`CA`) vs `3` (`ES`) en móvil estrecho | **Aceptada sin cambios** | Aprobada explícitamente por la responsable del proyecto. |
| `I18N-003` | Revisión de atributos `lang` en catálogo `DEV` | **Resuelta** | Añadido `lang="ca"` en `<section id="sec-layout-contenidors">` (`LayoutSections.tsx`) y en los enlaces catalanes del índice (`14.` y `15.`) de `DesignSystemPage.tsx`. |
| `I18N-004` | `Date.UTC(year, ...)` mapeaba años `0001`–`0099` a `1901`–`1999` | **Resuelta** | Extraído `createUtcMiddayDate` en `frontend/src/i18n/formatters.ts` usando `setUTCFullYear(...)`. Cubierto con regresión en `tests/i18n-formatters.test.ts`. |
| `I18N-005` | Validación de offsets en `ISO_TIMESTAMP_WITH_TZ` (`+99:00`) | **Resuelta** | Restringido patrón de offset a `(?:Z\|[+-](?:[01]\d\|2[0-3]):[0-5]\d)` además de `Number.isFinite(date.getTime())`. Cubierto con regresión. |
| `I18N-006` | Pérdida de `0,01 €` en `formatCurrencyFromCents` cerca de `Number.MAX_SAFE_INTEGER` | **Resuelta** | División entera exacta `(absCents - (absCents % 100)) / 100` y formateo decimal exacto en `Intl.NumberFormat`. Cubierto hasta `MAX_SAFE_INTEGER` y `MIN_SAFE_INTEGER`. |

---

## 3. Resultados detallados por área

### 3.1. Arquitectura i18n, diccionarios y textos públicos
- **Diccionarios:** `frontend/src/i18n/locales/ca.json` y `es.json` cuentan con **59 claves hoja** en **12 grupos semánticos** con **paridad estructural exacta (`true`)**.
- **Claves no consumidas aún en UI (`6`):** `common.logoAlt`, `forms.requiredField`, `states.loading`, `states.retry`, `errors.generic`, `errors.connection` — todas ellas reservadas para pantallas funcionales futuras (`5.5`–`5.9`).
- **Barrido de UI pública:** las `8` rutas públicas (`/`, `/voluntariat`, `/acollides`, `/socis`, `/adopcions`, `/documents`, `/contacte`, `/login`), la página `404` (`NotFoundPage`), `PublicHeader`, `PublicNavigation`, `MobileNavigation`, `PublicFooter`, `SkipLink` y `document.title` cambian íntegramente entre `ca` y `es` sin literales públicos sin traducir.

### 3.2. Pruebas automatizadas, tipado y calidad de código
- `npm test`: **`108` superadas, `0` fallidas, `0` omitidas** (`24` suites).
- `node --test local-data/tests/demo-dogs-integration.test.ts`: **`3/3` superadas**.
- `npm run typecheck` y `npm run typecheck:backend`: **`0` errores**.
- `npm run lint:all` (`eslint`, `stylelint`, `check-css-policy.mjs`): **`0` errores / `0` incumplimientos**.
- `git diff --check`: **`0` errores** de formato o marcadores.

### 3.3. Auditoría de seguridad y dependencias
- `npm audit --omit=dev`: **`0` vulnerabilidades** en dependencias de producción.
- `npm audit` (incluyendo `devDependencies`): **`3` vulnerabilidades altas** en `ws` (`8.0.0 - 8.22.2`) vía `miniflare` / `wrangler` (`GHSA-37g9-w4hg-h9qr`, riesgo aceptado `SEC-001` exclusivo de entorno de desarrollo local; no se ha ejecutado `npm audit fix --force`).

### 3.4. Base de datos D1 local y backend
- `npm run db:demo:status`: estado `B. Demo completamente cargada`, `5` migraciones aplicadas, **`949` registros funcionales** (`943/943` demo + `6` de configuración).
- `sqlite3 ... "PRAGMA foreign_key_check;"`: **0 filas** (integridad referencial íntegra).
- Backend local (`127.0.0.1:8787`): `/api/health` y `/api/health/db` devuelven `200 OK` (`{"status":"ok","database":"connected"}`).

### 3.5. Builds y verificación en navegador (`DEV`, `PRE`, `PRO`)
- **`DEV` (`http://localhost:5173/`):**
  - Verificadas las `8` rutas públicas + rutas `404` en `ca` y `es`, `<html lang>`, `document.title`, `SkipLink` (foco en `main#main-content`), navegación por teclado (`Tab`/`Enter`/`Space`) sobre `LanguageSelector`, `NAV-001` en `#sec-botones` y `#sec-formats-localitzats`, historial `goBack()`, menú móvil en `320×568` y `375×667`, y catálogo DEV (`15` secciones, selector aislado en sección `13`, tabla comparativa `Intl` en sección `15`, `lang="ca"` en `#sec-layout-contenidors`).
  - Barrido responsive en **11 viewports** (`320×568`, `375×667`, `390×844`, `667×375`, `768×1024`, `769×1024`, `844×390`, `1024×768`, `1280×800`, `1440×900`, `1920×1080`) en `ca` y `es`: `0` desbordamiento horizontal (`bodyWidth === innerWidth`), cabecera en `132px` y `7` enlaces de escritorio en **1 única fila** desde `768px` (`nav` `50px`).
  - Consola y red: `0` errores de consola y `0` fallos HTTP `>= 400`.
  - Observación menor no bloqueante en `DEV`: en el DOM de `/dev/design-system`, `#sec-formats-localitzats` (`15.`) se renderiza dentro de `.inner` antes que `#sec-layout-contenidors` (`14.`), mientras el índice superior lista `14.` antes que `15.`.
- **`PRE` (`vite preview` `http://127.0.0.1:4173/`) y `PRO` (`vite preview` `http://127.0.0.1:4173/`):**
  - Arranque por defecto en `ca`, cambio a `es`, persistencia tras `reload()`, retorno a `ca`, `404` bilingüe en `PublicLayout`, y deshabilitación total de herramientas `DEV` (`/dev/diagnostics` y `/dev/design-system` → `404`; `/?view=design-system` → portada pública normal). `0` errores de consola y `0` fallos de red.

### 3.6. Comprobaciones parciales o no ejecutables en sandbox
- **`localStorage` directo (`page.evaluate`):** el navegador del sandbox no expone `evaluate` ni acceso programático directo a `localStorage`; la persistencia de `localStorage` quedó cubierta por pruebas unitarias en Node (`tests/i18n-storage.test.ts` y `tests/i18n-provider.test.ts`) y por recarga completa (`page.reload()`) en `DEV`, `PRE` y `PRO`.
- **Zoom navegador `200%` y `prefers-reduced-motion`:** no automatizables de forma directa en la API del subagente navegador sandbox; trasladadas a la futura fase **5.10** (auditoría integral de accesibilidad, contraste WCAG 2.2 AA y *reduced motion*), sin incidencias conocidas dado el diseño con unidades `rem` y `@media (prefers-reduced-motion: reduce)` en `accessibility.css`.
- **`SEC-001` (`ws` en `devDependencies`):** riesgo conocido y documentado en desarrollo local; mantener pendiente de revisión antes de despliegue.

---

## 4. Conclusión

La Fase **5.4** queda técnicamente validada y **lista para cierre y commit en la tarea `5.4.10`** (`SÍ`).
