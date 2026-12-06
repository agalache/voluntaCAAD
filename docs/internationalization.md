# Arquitectura de Internacionalización (`i18n` — Catalán y Castellano)

> **Estado:** Diseño técnico aprobado para la **Fase 5.4** (Tarea `5.4.1`). En esta tarea no se implementan diccionarios ni componentes todavía; la implementación comenzará en la tarea `5.4.2`.

---

## 1. Decisiones funcionales aprobadas

La arquitectura respeta íntegramente las decisiones consolidadas en [frontend-architecture.md](frontend-architecture.md), [functional-specification.md](functional-specification.md), [data-model-members.md](data-model-members.md) y [routing.md](routing.md):

- **`DEC-FE-005` (Bilingüismo `ca` / `es` sin librerías externas):**
  - **Catalán (`ca`) como idioma predeterminado** y **castellano (`es`) como alternativa**.
  - Diccionarios propios en TypeScript/JSON (`ca.json`, `es.json`) y proveedor propio (`I18nProvider`), sin dependencias externas ni uso de `dangerouslySetInnerHTML`.
  - Cambio inmediato sin recargar la página, actualizando `<html lang="ca|es">`, `document.title` y textos de interfaz.
  - Persistencia local de preferencia para visitantes (conservada al cerrar sesión) y futura sincronización con `users.preferred_language` en D1 para usuarios autenticados.
- **`DEC-FE-001` (Rutas fijas en catalán):** todas las URLs públicas permanecen estables en catalán (`/`, `/voluntariat`, `/acollides`, `/socis`, `/adopcions`, `/documents`, `/contacte`, `/login`), sin prefijos `/ca/` ni `/es/` ni rutas duplicadas por idioma.
- **`DEC-005` (Contenido libre y datos propios):** no se traducen nombres propios, nombres de perros, referencias, datos personales ni contenidos libres introducidos por usuarios.

---

## 2. Inventario de textos en `frontend/src/`

### Grupo A — Textos de interfaz traducibles

| Módulo / Archivo | Textos identificados | Grupo semántico |
|---|---|---|
| `components/layout/SkipLink/SkipLink.tsx` & `layouts/PublicLayout.tsx` | `'Saltar al contingut principal'` | `accessibility` |
| `components/layout/PublicHeader/PublicHeader.tsx` | `brandSubtitle` (`'Associació de voluntaris · Penedès i Garraf'`), `openMenuLabel` (`'Obrir el menú de navegació'`), `closeMenuLabel` (`'Tancar el menú de navegació'`) | `header` |
| `components/layout/PublicNavigation/PublicNavigation.tsx` | `ariaLabel` (`'Navegació principal'`) | `navigation` |
| `components/layout/MobileNavigation/MobileNavigation.tsx` | `ariaLabel` (`'Navegació principal mòbil'`) | `navigation` |
| `app/routePaths.ts` | Etiquetas de `PUBLIC_MAIN_NAV_ITEMS` (`'Inici'`, `'Voluntariat'`, `'Acollides'`, `'Fes-te soci'`, `'Adopcions'`, `'Documents'`, `'Contacte'`), `PRIVATE_AREA_LINK` (`'Àrea privada'`) y títulos de `PUBLIC_ROUTE_TITLES` y `NOT_FOUND_PAGE_TITLE` | `navigation`, `metadata` |
| `components/layout/PublicFooter/PublicFooter.tsx` | `brandSubtitle`, `provisionalDescription`, `collaborateHeading` (`'Col·labora'`), `infoHeading` (`'Informació'`), `donationsLabel` (`'Donacions'`), `socialHeading` (`'Canals oficials'`), `aria-label` `'Informació legal'` | `footer` |
| `pages/public/publicPagesContent.ts` & `ProvisionalPageView.tsx` | `title`, `description`, `statusLabel` (`'Ruta pública activa'`), `body`, etiqueta `'Ruta configurada:'`, acción `'Torna a l’inici'` para las `8` rutas públicas provisionales | `pages`, `auth` |
| `pages/public/NotFoundPage.tsx` & `publicPagesContent.ts` | `title` (`'No hem trobat aquesta pàgina'`), `description`, `secondaryMessage`, `primaryActionLabel` (`"Tornar a l'inici"`), `secondaryActionLabel` (`'Contacta amb nosaltres'`) | `notFound` |
| `components/ui/Logo/Logo.tsx` | `alt` por defecto (`'VoluntaCAAD'`; cuando sea decorativo mantiene `alt=""`; cuando actúe como enlace o imagen informativa podrá recibir texto traducido vía prop) | `common` |
| `components/ui/LoadingState`, `EmptyState`, `ErrorState`, `FormField`, `Alert` | Actualmente reciben textos por props (sin cadenas fijas en catalán salvo `requiredLabel = '*'` en `FormField.tsx`); consumirán claves de `states`, `forms` y `errors` cuando se usen en páginas reales | `states`, `forms`, `errors` |
| `services/api.ts` (futuro) | Mensajes controlados de red, timeout y errores HTTP orientados a usuario cuando se expongan en UI | `errors` |

### Grupo B — Datos no traducibles
- Marca oficial **`VoluntaCAAD`**.
- Nombres propios de personas y perros, códigos de referencia, observaciones privadas, correos, teléfonos y contenido libre introducido por usuarios.
- Símbolo de copyright y año (`© {year} VoluntaCAAD`).

### Grupo C — Identificadores técnicos (no traducibles)
- Rutas URL (`/`, `/voluntariat`, `/acollides`, `/socis`, `/adopcions`, `/documents`, `/contacte`, `/login`, `/dev/*`).
- Códigos y enums internos (`'ca'`, `'es'`, variantes de `Button`/`Badge`/`Alert`/`Container`, `id="main-content"`, `scrollY` keys).
- Código visual `404` en `NotFoundPage`.

### Grupo D — Herramientas exclusivas `DEV`
- `frontend/src/dev/diagnostics/` (`DiagnosticsPage.tsx`) y `frontend/src/dev/design-system/` (`DesignSystemPage.tsx`, `sections/*`): mantienen sus textos técnicos en catalán/castellano técnico sin obligar traducción bilingüe, y quedan excluidas de `PRE` y `PRO` mediante `import.meta.env.DEV`. Los componentes UI del catálogo seguirán admitiendo props de texto traducibles.

---

## 3. Estructura de archivos propuesta

```text
frontend/src/i18n/
  locales/
    ca.json
    es.json
  types.ts
  config.ts
  storage.ts
  translationHelpers.ts
  formatters.ts
  I18nProvider.tsx
  useTranslation.ts
  index.ts
```

### Responsabilidad de cada módulo (sin dependencias circulares)
1. `locales/ca.json` y `locales/es.json`: diccionarios fuente organizados por grupos semánticos.
2. `types.ts`: define `Language = 'ca' | 'es'`, la estructura tipada del diccionario a partir de `ca.json` (`typeof ca`), `TranslationKey` (claves anidadas tipadas) y parámetros de interpolación.
3. `config.ts`: constantes (`DEFAULT_LANGUAGE = 'ca'`, `SUPPORTED_LANGUAGES = ['ca', 'es']`, `STORAGE_KEY = 'voluntacaad:language'`, mapa de locales `ca-ES` / `es-ES`).
4. `storage.ts`: lectura y escritura defensiva en `localStorage` con validación de idioma y fallback seguro ante errores o valores inválidos.
5. `translationHelpers.ts`: resolución pura de claves, interpolación segura de variables `{{nombre}}` (como texto plano, nunca HTML), pluralización con `Intl.PluralRules` y fallback controlado ante claves inexistentes.
6. `formatters.ts`: utilidades basadas en `Intl.DateTimeFormat`, `Intl.NumberFormat`, `Intl.PluralRules` y `Intl.Collator` parametrizadas por `Language`.
7. `I18nProvider.tsx`: contexto React que inicializa el idioma, sincroniza `document.documentElement.lang`, expone `language` y `setLanguage`, y persiste la preferencia local.
8. `useTranslation.ts`: hook de consumo que valida el contexto y devuelve `{ t, language, setLanguage }`.
9. `index.ts`: punto de exportación público del módulo `i18n`.

---

## 4. Modelo de diccionarios y estrategia de tipado (`5.4.2` completada)

Diccionarios implementados en [ca.json](../frontend/src/i18n/locales/ca.json) y [es.json](../frontend/src/i18n/locales/es.json) junto con [config.ts](../frontend/src/i18n/config.ts) y [types.ts](../frontend/src/i18n/types.ts), totalizando **`59` claves hoja** distribuidas en `12` grupos semánticos:

| Grupo semántico | Claves | Uso principal |
|---|---:|---|
| `common` | `1` | `logoAlt` (`VoluntaCAAD`) |
| `accessibility` | `11` | `skipToMain`, menú móvil, `aria-label` de navegación/selector y nombres/códigos de idioma |
| `navigation` | `8` | Etiquetas de las `8` rutas públicas (reutilizadas en cabecera, menú móvil, footer, páginas provisionales y metadatos) |
| `header` | `1` | `brandSubtitle` |
| `footer` | `6` | `collaborate`, `information`, `donations`, `officialChannels`, `provisionalDescription`, `copyright` (`© {{year}} VoluntaCAAD`) |
| `pages` | `17` | `provisional.*` (`3`) y `description`/`body` de las `7` páginas públicas informativas (`14`) |
| `auth` | `2` | `login.description` y `login.body` |
| `notFound` | `5` | Textos completos de `NotFoundPage` |
| `forms` | `1` | `requiredField` |
| `states` | `2` | `loading` y `retry` |
| `errors` | `2` | `generic` y `connection` |
| `metadata` | `3` | `siteTitle`, `pageTitlePattern` (`{{page}} · VoluntaCAAD`) y `notFound` |
| **Total** | **`59`** | **Paridad `100%` verificada en `ca.json` y `es.json`** |

### Normas de incorporación y mantenimiento
- **Regla obligatoria:** toda nueva funcionalidad deberá incorporar simultáneamente sus traducciones en `ca.json` y `es.json`; no se introducirán textos visibles de interfaz directamente en los componentes una vez migrados a `i18n`.
- **Convenciones:** claves semánticas en `camelCase` agrupadas por contexto (sin frases completas como clave, sin HTML en los diccionarios, reutilizando `navigation.*` para evitar duplicación de etiquetas y títulos, y sintaxis `{{variable}}` equivalente entre idiomas).
- **Textos pendientes de fases futuras:** contenidos definitivos de `5.5`–`5.9` (portada, voluntariado, socios/donaciones, acogidas, adopciones, documentos, contacto y login real), textos legales definitivos, redes sociales oficiales, formularios y avisos de negocio privados.

### Tipado estricto y control de calidad (sin `any` ni librerías externas)
- **Tipado en compilación (`tsc -b`):** [types.ts](../frontend/src/i18n/types.ts) deriva `Dictionary = typeof caDictionary`, valida la paridad estructural bidireccional exacta con `es.json` (`DICTIONARY_STRUCTURE_PARITY: AssertEqual<Dictionary, typeof esDictionary> = true`) y genera `TranslationKey = LeafKeys<Dictionary>` aceptando únicamente claves hoja válidas (rechazando grupos intermedios y claves inexistentes).
- **Soporte JSON en TypeScript:** `frontend/tsconfig.app.json` utiliza `"moduleResolution": "bundler"`, que habilita la importación tipada de JSON sin cambios adicionales.
- **Pruebas automatizadas ([i18n-dictionaries.test.ts](../tests/i18n-dictionaries.test.ts)):** validan sintaxis JSON UTF-8, ausencia de claves duplicadas en el JSON original, igualdad exacta de estructura y claves, ausencia de valores vacíos o con solo espacios, equivalencia y formato correcto de variables `{{...}}`, valores de `config.ts`, rechazo en compilación TypeScript de claves inválidas/grupos intermedios y casos negativos.

---

## 5. Núcleo funcional implementado (`5.4.3` completada)

Implementado en [translationHelpers.ts](../frontend/src/i18n/translationHelpers.ts), [I18nContext.ts](../frontend/src/i18n/I18nContext.ts), [I18nProvider.tsx](../frontend/src/i18n/I18nProvider.tsx), [useTranslation.ts](../frontend/src/i18n/useTranslation.ts), [index.ts](../frontend/src/i18n/index.ts) e integrado en la raíz de [main.tsx](../frontend/src/main.tsx) envolviendo `<BrowserRouter>` dentro de `<StrictMode>`.

### API pública (`frontend/src/i18n/index.ts`)
- `I18nProvider`, `useTranslation`, `translate`, `isValidLanguage`, `DEFAULT_LANGUAGE`, `SUPPORTED_LANGUAGES`, `LANGUAGE_LOCALES`, `LANGUAGE_STORAGE_KEY`.
- Tipos: `Language`, `Dictionary`, `TranslationKey`, `TranslationParams`, `TranslationFunction`, `I18nContextValue`, `I18nProviderProps`.

```ts
const { t, language, locale, setLanguage } = useTranslation()

t('navigation.home') // 'Inici' | 'Inicio'
t('footer.copyright', { year: 2026 }) // '© 2026 VoluntaCAAD'
```

### Resolución, variables, pluralización y fallback
- **Resolución segura:** `translate(language, key, params?)` recorre claves anidadas por `.` comprobando `Object.prototype.hasOwnProperty` en cada segmento (sin recorrer prototipos como `__proto__`, `constructor` o `toString`, sin `any`, `eval`, `Function` ni HTML).
- **Interpolación `{{variable}}`:** admite `string` y `number` (incluyendo `0`, acentos, apóstrofos y Unicode) en una sola pasada sin reinterpretar `{{...}}` dentro de los valores dinámicos. Si falta una variable obligatoria, conserva `{{variable}}` literal (sin sustituir por `undefined`).
- **Fallback defensivo:** idioma inválido → `'ca'`; clave ausente en el idioma activo → intenta `'ca'`; clave ausente también en `'ca'` → devuelve `[clave]`. En `DEV` emite avisos deduplicados (`warnOnceInDev`) sin registrar valores dinámicos introducidos por usuarios; en `PRE`/`PRO` nunca bloquea la aplicación.
- **Pluralización:** los `59` textos actuales no requieren plurales; cuando surjan en pantallas posteriores se incorporarán mediante `Intl.PluralRules(locale)`.
- **Contexto React y `<html lang>`:** `I18nProvider` inicializa el estado en `'ca'`, ignora cambios redundantes cuando se selecciona el idioma activo, sincroniza `document.documentElement.lang` mediante `useEffect` (compatible con `StrictMode`) y `useTranslation()` lanza un error claro si se invoca fuera del proveedor.

### Alcance y limitaciones actuales de `5.4.3`
- Los textos de las páginas y componentes públicos todavía **no** consumen los diccionarios (se migrarán tras el selector).
- El selector visual `CA / ES` se implementará en **`5.4.4`**.
- La persistencia en `localStorage` se implementará en **`5.4.5`**.
- La traducción dinámica de `document.title` se realizará en **`5.4.7`**.
- Los formateadores `Intl` de fechas, números y moneda llegarán en **`5.4.8`**.
- Pruebas en `tests/i18n-translation.test.ts` (`5/5` unitarias + tipado) y `tests/i18n-provider.test.ts` (`3/3` SSR + manejo de error de contexto); el cambio de estado dinámico React en navegador queda diferido al contar con el selector visual en `5.4.4`.

---

## 6. Gestión del idioma (`I18nProvider`), persistencia (`5.4.5`) y futura integración con Login

Implementada la persistencia local en [storage.ts](../frontend/src/i18n/storage.ts) e integrada en [I18nProvider.tsx](../frontend/src/i18n/I18nProvider.tsx):

- **Clave y formato:** `LANGUAGE_STORAGE_KEY = 'voluntacaad:language'`, almacenando únicamente `'ca'` o `'es'` en texto plano (sin JSON ni datos personales, cookies ni `sessionStorage`).
- **Precedencia de inicialización (evaluación perezosa en `useState`):**
  1. `initialLanguage` explícito y válido (`'ca'` o `'es'`). *(Si se pasa un valor inválido, se ignora y continúa la precedencia).*
  2. Preferencia local válida en `localStorage`, cuando `persistLanguage` está habilitado (`true` por defecto).
  3. `DEFAULT_LANGUAGE` (`'ca'`).
- **Lectura y escritura defensivas (`storage.ts`):** no accede a `window` ni `localStorage` al importar el módulo; protege con `try/catch` tanto la obtención de `window.localStorage` (`SecurityError`) como `getItem`/`setItem` (`QuotaExceededError`, almacenamiento bloqueado o entorno SSR/Node). Evita escrituras redundantes cuando el valor almacenado ya coincide y nunca llama a `localStorage.clear()`. Si la lectura o escritura falla, la aplicación continúa operando normalmente en memoria sin revertir el idioma activo ni emitir errores intrusivos.
- **Aislamiento de la demostración DEV:** [InteractiveSections.tsx](../frontend/src/dev/design-system/sections/InteractiveSections.tsx) configura `<I18nProvider syncDocumentLang={false} persistLanguage={false}>`, de modo que el selector de demostración nunca lee, sobrescribe ni elimina `voluntacaad:language` ni altera `document.documentElement.lang`.
- **Ámbito y comportamiento entre pestañas:** `localStorage` está ligado al origen web (`DEV`, `PRE` y `PRO` mantienen almacenes independientes). Una pestaña nueva recupera el último idioma guardado, mientras que pestañas ya abiertas conservan su idioma actual hasta recargar o cambiarlo manualmente (sin listener `storage` en tiempo real en esta fase).
- **Cambio manual (`setLanguage(nextLang)`):** actualiza estado React, `locale`, `document.documentElement.lang` y persiste fuera del callback de `setState`, manteniendo intactos URL, query, `#ancla`, `scrollY`, historial y foco.
- **Integración futura con Login (documentada, sin implementar):**
  - En D1 (`users.preferred_language`, `CHECK (preferred_language IN ('es', 'ca'))`, por defecto `'ca'`), al autenticarse un usuario en fases posteriores, el frontend adoptará `user.preferred_language` y sincronizará `localStorage`.
  - Al cambiar de idioma con sesión iniciada, actualizará tanto `localStorage` como la cuenta del usuario en backend (`PATCH` de perfil).
  - Al cerrar sesión, se conservará la última preferencia local válida en `localStorage`.
- **Estado de migración actual (`5.5.1`–`5.5.9` Home aprobada visualmente y auditada):**
  - Los diccionarios `ca.json` y `es.json` cuentan con **`78` claves** por idioma con paridad exacta tras añadir `pages.home.hero.*`, `pages.home.help.*`, `pages.home.caadBand.*` y `pages.home.contactBand.*`.
  - La página `/` renderiza las `4` secciones definitivas ([HomeHeroSection.tsx](../frontend/src/pages/public/home/HomeHeroSection.tsx), [HomeHelpGridSection.tsx](../frontend/src/pages/public/home/HomeHelpGridSection.tsx), [HomeCaadSection.tsx](../frontend/src/pages/public/home/HomeCaadSection.tsx) y [HomeContactSection.tsx](../frontend/src/pages/public/home/HomeContactSection.tsx)); el resto de rutas públicas (`7`) y `/login` conservan su vista provisional hasta `5.6`–`5.9`.
  - **`I18N-003` (resuelta en `5.4.9`):** retirado el atributo temporal `lang="ca"` en `<main>` de [PublicLayout.tsx](../frontend/src/layouts/PublicLayout.tsx) (`5.4.7`), y marcados con `lang="ca"` los enlaces/secciones en catalán del catálogo `DEV` ([DesignSystemPage.tsx](../frontend/src/dev/design-system/DesignSystemPage.tsx) y [LayoutSections.tsx](../frontend/src/dev/design-system/sections/LayoutSections.tsx)) dentro del contenedor `lang="es"`.
  - **`I18N-004`, `I18N-005`, `I18N-006` (resueltas en `5.4.9`):** en [formatters.ts](../frontend/src/i18n/formatters.ts), `createUtcMiddayDate` usa `setUTCFullYear` para preservar años `0001`–`0099`, `ISO_TIMESTAMP_WITH_TZ` valida offsets `00:00`–`23:59`, y `formatCurrencyFromCents` evita pérdida de precisión flotante hasta `Number.MAX_SAFE_INTEGER`.
  - [NavigationManager.tsx](../frontend/src/app/NavigationManager.tsx) separa el efecto de `document.title` (`[location.pathname, devToolsEnabled, t]`) del efecto de scroll/foco/anclas (`[location.pathname, location.hash, location.key, navigationType]`), protegiendo `NAV-001` frente a cambios de idioma.
  - Los contenidos definitivos de páginas corresponden a **`5.5`–`5.9`**.
- **Correcciones responsive bilingües (`5.4.6.1`):**
  - **`I18N-001` (aprobada visualmente el `06/12/2026`):** causada por el espacio horizontal combinado de `gap: var(--space-2)` (`48px`) y `padding-inline: var(--space-3)` (`168px`) en [PublicNavigation.module.css](../frontend/src/components/layout/PublicNavigation/PublicNavigation.module.css). Resuelta manteniendo el breakpoint `48rem` (`768px`) mediante `gap: var(--space-1)` (`4px`) y `padding: var(--space-3) var(--space-2)` (`8px` horizontal) entre `48rem` y `64rem`, restaurando `gap: var(--space-2)` y `padding-inline: var(--space-3)` desde `64rem` (`1024px`). Altura de cabecera en `768px`/`769px` `es`: `190px` → `132px` (`<nav>` estable en `50px` en los `11` viewports de escritorio `768px`–`1920px` para `ca` y `es`, enlaces `>= 48.16×50px`, `0` desbordamiento horizontal en las `16` resoluciones `320px`–`1920px`).
  - **`I18N-002` (aceptada sin cambios):** el subtítulo institucional en móvil puede ocupar más líneas en castellano (`3`) que en catalán (`2`).
- **Pruebas `5.4.5`:** `tests/i18n-storage.test.ts` (`4/4`) y `tests/i18n-provider.test.ts` (`4/4`) en Node; escenarios `A`–`D` y `G`–`J` verificados en navegador DEV (`E`/`F` mediante pruebas unitarias por restricción `page.evaluate` del sandbox).

---

## 7. Integración con React Router

- `routePaths.ts` mantendrá las rutas y rutas de navegación estables en catalán (`to`), sustituyendo en `5.4.3` las etiquetas `label` y títulos por `labelKey` y `titleKey` (claves de `TranslationKey`).
- `NavigationManager.tsx` y `navigationHelpers.ts`:
  - `resolvePageTitle` recibirá también la función de traducción `t` (o diccionario activo) para actualizar `document.title` al cambiar de ruta **y al cambiar de idioma**, sin alterar `location.key`, `ScrollPositionStore` (límite `50` en memoria), gestión de foco (`#main-content`) ni `observeAnchorScroll` (`NAV-001`).
  - Cambiar de idioma **no** genera una entrada de historial ni ejecuta el scroll al inicio ni mueve el foco.

---

## 8. Selector de idioma (`CA` / `ES`) — Aprobado visualmente el `06/12/2026` (`5.4.4`)

Implementado en [LanguageSelector.tsx](../frontend/src/components/ui/LanguageSelector/LanguageSelector.tsx) y [LanguageSelector.module.css](../frontend/src/components/ui/LanguageSelector/LanguageSelector.module.css), exportado desde `frontend/src/components/ui/index.ts` e integrado por defecto en el `languageSlot` de [PublicHeader.tsx](../frontend/src/components/layout/PublicHeader/PublicHeader.tsx) (y demostrado de forma aislada con `<I18nProvider syncDocumentLang={false}>` en el catálogo DEV).

- **Diseño e interacción:** control compacto `CA | ES` (`12px` `--text-xs`, fondo transparente, sin banderas, iconos ni desplegables); idioma activo en negrita (`--font-weight-bold`), subrayado y color `--color-text` (`10.74:1` sobre `#ffffff`); inactivo en peso normal (`400`) y color `--color-text-secondary` (`6.74:1` sobre `#ffffff`), con subrayado en `:hover` y contorno `:focus-visible`.
- **Semántica y accesibilidad:** `<div role="group" aria-label={t('accessibility.languageSelector')}>`, botones nativos `<button type="button">` con `lang="ca"`/`lang="es"`, nombres accesibles completos (`Català`/`Castellà`, `Catalán`/`Castellano`), `aria-pressed` y separador `|` decorativo (`aria-hidden="true"`). Navegable con `Tab`/`Shift+Tab`/`Enter`/`Space`, manteniendo el foco en el botón tras pulsar.
- **Ubicación y tamaño interactivo:** botones de **`44×44px`** (`--touch-target-min`, grupo `91.11×44px`) situados antes de `Àrea privada` en escritorio (`>= 48rem`) y antes del botón hamburguesa en móvil (`< 48rem`). Al pulsar `CA`/`ES` con el menú móvil abierto, el menú permanece abierto y no se produce navegación, recarga, cambio de ruta/scroll ni pérdida de foco.
- **Validación responsive (`320px`–`1920px` + `667×375`):** `0` desbordamiento horizontal, `0` solapamientos, `0` textos cortados y `0` errores de consola en los `13` viewports para ambos idiomas (`CA` y `ES`).
- **Pendiente de siguientes tareas:**
  - Traducción completa de cabecera, navegación, menú móvil y footer pendiente de **`5.4.6`**.
  - Traducción de páginas públicas y `document.title` pendiente de **`5.4.7`**.

---

## 9. Formateadores localizados (`Intl` — `5.4.8` completada)

Implementados en [formatters.ts](../frontend/src/i18n/formatters.ts) y exportados desde [index.ts](../frontend/src/i18n/index.ts), reutilizando `LANGUAGE_LOCALES` (`ca-ES` / `es-ES`), `OPERATIONAL_TIME_ZONE = 'Europe/Madrid'`, `OPERATIONAL_CURRENCY = 'EUR'` y `MISSING_DISPLAY_VALUE = '—'` de [config.ts](../frontend/src/i18n/config.ts):

- **Norma obligatoria:** todos los componentes futuros (socios, perros, cuotas, calendario) deberán utilizar estos formateadores centralizados sin duplicar lógica local de formato.
- **API y firmas principales (`Language` explícito, independientes de React y `localStorage`):**
  - `formatDate(value, language, variant = 'short' | 'medium' | 'long')`: fechas civiles `YYYY-MM-DD` (p. ej. `birth_date`, `entry_date`, `last_walk_date`, licencias GPP). Valida meses, días y años bisiestos (rechaza `2026-02-30` o `0000-01-01`) y formatea en `UTC` sobre mediodía UTC para evitar desplazamientos de día en cualquier zona horaria del navegador (`06/12/2026`, `6 de desembre del 2026` / `6 de diciembre de 2026`).
  - `formatDateTime(value, language, variant = 'short' | 'medium' | 'long')`: timestamps ISO 8601 con zona explícita (`Z` u offset), mostrados en `Europe/Madrid`. Rechaza cadenas ambiguas sin zona horaria (los campos sin offset de D1 deberán normalizarse en la frontera de datos antes de mostrarse).
  - `formatTime(value, language)`: horas locales de turnos `HH:mm` (`00:00`–`23:59` en formato 24h sin conversión horaria; `09:30` permanece `09:30`).
  - `formatWeekday(value, language, variant = 'long' | 'short')`: día de la semana desde fecha civil válida mediante `Intl.DateTimeFormat` (`diumenge` / `domingo`), sin arrays manuales.
  - `formatNumber(value, language, options?)`: `Intl.NumberFormat` para números finitos (`-0` normalizado a `0`).
  - `formatCurrency(euros, language)` y `formatCurrencyFromCents(cents, language)`: moneda `EUR` con `2` decimales (`20,00 €`). `formatCurrencyFromCents` exige enteros seguros (`Number.isSafeInteger`) y es la función prevista para `membership_fees.amount_cents` y `membership_payments.*_cents` (evitando dividir dos veces entre `100`).
  - `formatPercentage(ratio, language, options?)`: proporción numérica (`0.25` → `25 %`, `0.754` → `75,4 %`).
  - `compareLocalizedStrings(a, b, language)`: `Intl.Collator` (`sensitivity: 'base'`, `numeric: true`) con desempate determinista (`sensitivity: 'variant'`).
- **Valores ausentes o inválidos:** `null`, `undefined`, `NaN`, `Infinity`, fechas inexistentes u horas fuera de rango devuelven `—` (`MISSING_DISPLAY_VALUE`), sin sustituir importes por `0` ni fechas por la fecha actual.
- **Rendimiento:** caché acotada (`MAX_FORMATTER_CACHE = 48`) por configuración para `Intl.DateTimeFormat`, `Intl.NumberFormat` e `Intl.Collator`.
- **Pluralización futura (`Intl.PluralRules`):** se aplicará junto con claves de diccionario (`1 dia / 2 dies`, `1 día / 2 días`, `1 passeig / 2 passejos`, `1 paseo / 2 paseos`) cuando existan pantallas con conteos variables.
- **Catálogo DEV (`15. Formats localitzats`) y pruebas:** sección `#sec-formats-localitzats` añadida en [LocalizedFormatsSection.tsx](../frontend/src/dev/design-system/sections/LocalizedFormatsSection.tsx) (excluida de `PRE`/`PRO`) y `7` bloques de pruebas en [i18n-formatters.test.ts](../tests/i18n-formatters.test.ts) (incluyendo procesos Node aislados con `TZ` en `UTC`, `Europe/Madrid`, `America/Los_Angeles` y `Pacific/Auckland`).

---

## 10. Estrategia de pruebas y plan de implementación (`5.4.2`–`5.4.10`)

- **Pruebas automatizadas planificadas (sobre `node --test` existente, sin nuevas dependencias):**
  - Paridad completa de claves entre `ca.json` y `es.json`, detección de valores vacíos y consistencia de variables `{{...}}`.
  - Tipado estricto con `tsc -b --noEmit`.
  - Comportamiento de `translate` / `formatters` (variables, plurales, claves inexistentes, idioma inválido).
  - Persistencia defensiva en `storage.ts` (`localStorage` disponible, bloqueado o corrupto).
  - Renderizado SSR y en navegador: idioma inicial `ca`, cambio inmediato a `es`, actualización de `<html lang>` y `document.title`, conservación de ruta/scroll/foco, ausencia de regresiones en `PRE`/`PRO` y verificación responsive en ambos idiomas.
- **Hoja de ruta de la Fase 5.4:**
  - `5.4.2`: Creación de diccionarios `ca.json` / `es.json` y pruebas de paridad.
  - `5.4.3`: Implementación de `I18nProvider`, `useTranslation`, formateadores e integración con `Router` / `NavigationManager`.
  - `5.4.4`: Implementación y validación visual del selector de idioma `CA / ES` en cabecera escritorio y móvil (`320px`–`1440px`).
  - `5.4.5`+: Traducción completa de componentes estructurales, páginas provisionales, `NotFoundPage` y pruebas integrales de cierre de fase.
