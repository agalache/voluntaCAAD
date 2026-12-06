# Biblioteca de Componentes UI Reutilizables (`frontend/src/components/ui/`)

> **Estado:** Implementada y verificada en la **Tarea 5.2.5** (Fase 5 — Base UI sin textos de negocio fijos, sin rutas ni lógica de dominio; `PublicHeader`, `PublicNavigation`, `MobileNavigation`, `PublicFooter`, `SkipLink`, páginas provisionales y `NotFoundPage` conectados a `i18n`, con `5.4.7` aprobada visualmente el `06/12/2026`). Los componentes que muestren fechas, horas, importes o porcentajes deberán usar los formateadores centralizados de `frontend/src/i18n/formatters.ts` (demostrados en la sección `15. Formats localitzats` del catálogo DEV).

## 1. Principios de diseño y accesibilidad

- **CSS Modules + Design Tokens:** todos los estilos usan exclusivamente variables definidas en [tokens.css](../frontend/src/styles/tokens.css), sin `!important`, sin colores hexadecimales fuera de `tokens.css` y sin estilos `inline` estáticos.
- **Sin texto de negocio codificado:** los componentes genéricos reciben etiquetas, mensajes, descripciones y `alt` por props para poder reutilizarse con cualquier idioma (`ca` / `es`) en fases posteriores.
- **Objetivos táctiles y foco:** los controles interactivos (`Button`, `Input`, `Select`, `Textarea`, `Checkbox`) garantizan `min-height: var(--touch-target-min)` (`2.75rem` / `44 px`) y contorno visible `:focus-visible`.
- **Anuncios accesibles diferenciados:** `Alert` distingue avisos estáticos (`live="off"` por defecto, sin `role="alert"`) de avisos dinámicos (`live="polite"` -> `role="status"`, `live="assertive"` -> `role="alert"`). `LoadingState` expone `role="status"`, `aria-live="polite"` y `aria-busy="true"`; `ErrorState` expone `role="alert"`.

---

## 2. Componentes implementados (15)

Todos se exportan desde [index.ts](../frontend/src/components/ui/index.ts):

| Componente | Archivo | Props principales | Variantes / Notas |
|---|---|---|---|
| `Logo` | `Logo/Logo.tsx` | `variant`, `size`, `alt`, `decorative` | `variant`: `full \| compact \| icon`; `size`: `sm \| md \| lg \| xl`. Si `decorative=true`, aplica `alt=""` y `aria-hidden="true"`. |
| `Button` | `Button/Button.tsx` | `variant`, `size`, `fullWidth`, `loading`, `loadingText`, `leftIcon`, `rightIcon`, `type` | `variant`: `primary \| secondary \| soft \| ghost \| danger`; `size`: `sm \| md \| lg`. Usa `type="button"` por defecto. |
| `Card` | `Card/Card.tsx` | `variant`, `padding`, `as`, `header`, `actions` | `variant`: `default \| subtle \| outlined \| elevated`; `padding`: `sm \| md \| lg`; `as`: `div \| section \| article`. |
| `Badge` | `Badge/Badge.tsx` | `variant`, `icon`, `children` | `variant`: `success \| warning \| error \| info \| neutral \| gpp`. |
| `SectionHeading` | `SectionHeading/SectionHeading.tsx` | `title`, `description`, `level`, `actions`, `align`, `id` | `level`: `1 \| 2 \| 3 \| 4`; `align`: `start \| center`. |
| `FormField` | `FormField/FormField.tsx` (+ `FormFieldContext.ts`) | `id`, `label`, `hint`, `error`, `required`, `requiredLabel` | Provee `FormFieldContext` (`useId()`) para enlazar automáticamente `id`, `aria-describedby`, `aria-invalid` y `required` con los controles hijos. |
| `Input` | `Input/Input.tsx` | `invalid`, `fullWidth`, props nativos de `<input>` | Funciona dentro de `<FormField>` o de forma independiente. |
| `Select` | `Select/Select.tsx` | `options`, `placeholder`, `invalid`, `fullWidth` | Acepta array `options` (`{ value, label, disabled }`) o `<option>` hijos. |
| `Textarea` | `Textarea/Textarea.tsx` | `invalid`, `fullWidth`, `rows` (`4` por defecto) | Redimensionado vertical (`resize: vertical`). |
| `Checkbox` | `Checkbox/Checkbox.tsx` | `label`, `description`, `invalid` | Área táctil mínima `var(--touch-target-min)` y descripción enlazada por `aria-describedby`. |
| `Alert` | `Alert/Alert.tsx` | `variant`, `title`, `live`, `role`, `actions` | `variant`: `info \| success \| warning \| error`; `live`: `off \| polite \| assertive`. |
| `LoadingState` | `LoadingState/LoadingState.tsx` | `label`, `description`, `compact` | Spinner con soporte `prefers-reduced-motion: reduce`. |
| `EmptyState` | `EmptyState/EmptyState.tsx` | `title`, `description`, `icon`, `actions` | Contenedor centrado para listados o búsquedas sin resultados. |
| `ErrorState` | `ErrorState/ErrorState.tsx` | `title`, `description`, `retryLabel`, `onRetry`, `actions` | Renderiza botón de reintento opcional usando `Button`. |
| `LanguageSelector` | `LanguageSelector/LanguageSelector.tsx` | `className` | Selector compacto accesible `CA \| ES` conectado a `I18nProvider` (`role="group"`, `aria-pressed`, `44×44px`, aprobado visualmente el `06/12/2026`). |

---

## 3. Integración actual en `App.tsx`

La pantalla de diagnóstico [App.tsx](../frontend/src/App.tsx) consume `Logo`, `Card`, `Badge`, `Alert` y `Button`, eliminando de [App.module.css](../frontend/src/App.module.css) las clases duplicadas de tarjeta, insignias, alerta y botón.

---

## 4. Componentes pendientes para fases posteriores

Reservados para las siguientes tareas de la Fase 5 (cuando se implementen layout público, rutas, internacionalización y páginas):

- **UI compartido:** `Modal`, `Accordion`.
- **Layout público (`components/layout/`):** `PublicHeader`, `PublicNavigation`, `PublicFooter`, `LanguageSelector`.
- **Bloques de web pública (`components/public/`):** `HeroSection`, `ActivityCard`, `CallToAction`, `Steps`.

---

## 5. Cobertura de pruebas actual

[ui-components.test.ts](../tests/ui-components.test.ts) compila en memoria con `typescript` (`ts.transpileModule`) y valida mediante `react-dom/server` (`renderToStaticMarkup`):
- Variantes, `alt` y modo decorativo de `Logo`.
- `type="button"` por defecto, `disabled` y `aria-busy` en `Button`.
- Variantes de `Badge`.
- Enlace accesible (`for`, `id`, `aria-describedby`, `aria-invalid`, `required`, `role="alert"`) en `FormField` + `Input`, `Select`, `Textarea` y `Checkbox`.
- Distinción de avisos estáticos vs `live` en `Alert`.
- Atributos y acciones de `LoadingState`, `EmptyState` y `ErrorState`.

> Nota: estas pruebas verifican el renderizado SSR y atributos HTML generados; los eventos interactivos y el foco por teclado se validan en navegador real durante la verificación DEV.

---

## 6. Catálogo visual interactivo interno (`?view=design-system`, Tarea 5.2.6)

- **Finalidad:** herramienta interna reutilizable durante el desarrollo para inspeccionar visualmente los tokens reales de `tokens.css` y probar de forma interactiva los `14` componentes UI sin instalar Storybook ni dependencias externas.
- **URL de acceso en DEV:** `http://localhost:5173/?view=design-system` (la raíz `http://localhost:5173/` mantiene la pantalla de diagnóstico habitual).
- **Restricción por entorno y exclusión de PRE/PRO:** controlada mediante `import.meta.env.DEV` y `isDesignSystemView` en [devView.ts](../frontend/src/dev/design-system/devView.ts) con importación condicional `lazy(() => import('./dev/design-system/DesignSystemPage.tsx'))` en [main.tsx](../frontend/src/main.tsx). En los builds `PRE` (`build:pre`) y `PRO` (`build:pro`), Vite elimina el código muerto y no emite ningún chunk con el catálogo.
- **Secciones disponibles (`13`):** Colores (valores leídos en tiempo de ejecución y contraste calculado), Tipografía (`xs`–`5xl` en catalán y castellano), Espaciados, Radios y sombras, Logotipo, Botones (incluye playground interactivo con contador), Tarjetas, Indicadores (`Badge`), Encabezados (`SectionHeading`), Formularios (formulario ficticio con validación local y reinicio, sin API/D1/`localStorage`), Alertas (estáticas y generador `live="polite"` / `live="assertive"`), Estados de interfaz (conmutador `LoadingState` / `EmptyState` / `ErrorState` / contenido) y Accesibilidad.
- **Cómo añadir un nuevo componente o variante:**
  1. Implementar el componente y su CSS Module dentro de `frontend/src/components/ui/` y exportarlo desde [index.ts](../frontend/src/components/ui/index.ts).
  2. Añadir sus variantes o demostraciones interactivas importando el componente real en la sección correspondiente dentro de `frontend/src/dev/design-system/sections/` (sin duplicar estilos ni crear versiones alternativas).
  3. Añadir pruebas SSR en [ui-components.test.ts](../tests/ui-components.test.ts), ejecutar `npm run lint:all` y verificar visualmente en `http://localhost:5173/?view=design-system` en móvil (`320px`/`375px`) y escritorio (`1440px`).

---

## 7. Incidencias corregidas tras revisión visual (Tarea 5.2.6.2)

| Incidencia | Descripción y causa | Solución y archivos | Pruebas y resultado |
|---|---|---|---|
| `REV-001` | Todas las tarjetas de contraste compartían el mismo fondo beige (`Card variant="subtle"`) sin muestra visual real de los tokens ni diferenciación por criterio. | Añadidas `12` muestras visuales con clases CSS Modules reales (`--color-*`, incluyendo Neutro y GPP), cálculo numérico WCAG, criterio aplicable y estado `Cumple` / `No aplicable (decorativo)` en [tokenReaders.ts](../frontend/src/dev/design-system/tokenReaders.ts), [DesignSystemPage.module.css](../frontend/src/dev/design-system/DesignSystemPage.module.css) y [FoundationsSections.tsx](../frontend/src/dev/design-system/sections/FoundationsSections.tsx). | Regresión SSR en [design-system-catalog.test.ts](../tests/design-system-catalog.test.ts) + verificación visual en navegador (`0` errores): **superado y aprobado (`05/12/2026`)**. |
| `REV-002` | Las variantes `full` y `compact` compartían el mismo diseño gráfico diferenciándose por resolución (`960×960` / `480 KB` vs `256×256` / `65 KB`, más `logo-icon.png` de `512×512` / `132 KB` en `sm`). | Mantenida la optimización existente en [Logo.tsx](../frontend/src/components/ui/Logo/Logo.tsx) y añadida ficha por variante (recurso, resolución original, peso, uso recomendado y nota de cambio a `icon` en `sm`) en [ComponentsSections.tsx](../frontend/src/dev/design-system/sections/ComponentsSections.tsx). | Regresión SSR en [ui-components.test.ts](../tests/ui-components.test.ts) y [design-system-catalog.test.ts](../tests/design-system-catalog.test.ts) + descarga de los 3 PNG comprobada en navegador: **superado y aprobado (`05/12/2026`)**. |
| `REV-003` | `Button` con `fullWidth={false}` se estiraba al 100% dentro de contenedores flex columna con `align-items: stretch` (`.stack`). | Añadido `width: fit-content; max-width: 100%;` en `.button` dentro de [Button.module.css](../frontend/src/components/ui/Button/Button.module.css) (manteniendo `width: 100%` en `.fullWidth`). | Regresión en [ui-components.test.ts](../tests/ui-components.test.ts) + medición real en navegador (`159.52px` vs `1110px` en contenedor `1110px`, bloqueo de clics en `disabled`/`loading`): **superado y aprobado (`05/12/2026`)**. |

> **Limitaciones pendientes:** la emulación visual en navegador de `prefers-reduced-motion: reduce` (`page.emulateMedia()`) no está soportada por el entorno sandbox del navegador automatizado y queda pendiente de comprobación visual manual; las reglas CSS están implementadas y verificadas en código ([accessibility.css](../frontend/src/styles/accessibility.css), [Button.module.css](../frontend/src/components/ui/Button/Button.module.css), [LoadingState.module.css](../frontend/src/components/ui/LoadingState/LoadingState.module.css)). El zoom al `200%` fue validado manualmente por la responsable del proyecto el `05/12/2026`.

---

## 8. Componentes estructurales de layout (`frontend/src/components/layout/`, Tarea 5.3.2)

Exportados desde [components/layout/index.ts](../frontend/src/components/layout/index.ts) y demostrados en la sección `14. Layout i contenidors` de `/dev/design-system`:

- **`Container`** (`variant`: `public` (`--container-public`, `72rem` / `1152px`), `reading` (`--container-reading`, `46rem` / `736px`), `fluid` (sin `max-inline-size`); `as`: `div | section | article`): aplica `margin-inline: auto` y `padding-inline: var(--gutter-inline)` incluidos dentro del `max-inline-size`.
- **`PageSection`** (`background`: `default | surface | subtle | accent`; `spacing`: `compact | normal | generous`; `container`: `public | reading | fluid | none`; `as`: `section | div`): ocupa el 100% de ancho con fondo semántico y envuelve el interior con `Container` salvo `container="none"`.
- **`SkipLink`** (`targetId="main-content"`, texto por props): enlace fijo accesible visible solo al recibir foco (`:focus`/`:focus-visible`), sin `display: none`, `visibility: hidden` ni `!important`.

### Reglas para futuras páginas públicas (evitar defectos de layout)
1. No añadir `max-width` ni `padding-inline` sobre `<main>` en `PublicLayout`: las secciones `PageSection` deben poder extender su fondo al ancho completo.
2. No anidar dos `Container` con padding lateral: si se pasa un `Container` propio dentro de `PageSection`, usar `container="none"` en `PageSection`.
3. Usar siempre `Container` o `PageSection` en lugar de anchos máximos arbitrarios o márgenes correctivos.

```tsx
<PageSection background="subtle" spacing="normal" container="reading">
  <SectionHeading level={2} title="Títol de secció" />
  <p>Contingut centrat per a lectura còmoda.</p>
</PageSection>
```

---

## 9. Cabecera y navegación de escritorio (`PublicHeader` y `PublicNavigation`, Tarea 5.3.3)

Exportados desde [components/layout/index.ts](../frontend/src/components/layout/index.ts) y visibles directamente en cualquiera de las rutas públicas (`/`, `/voluntariat`, etc.):

- **`PublicHeader`:** cabecera de dos niveles en flujo normal del documento (sin `position: fixed`/`sticky` para no restar espacio vertical ni ocultar contenido al hacer zoom) sobre fondo blanco (`--color-surface`) con `Container variant="public"`.
  - **Nivel superior:** enlace de marca a `/` con `Logo` (`variant="compact"`, `size="md"`, `decorative`) + `VoluntaCAAD` + subtítulo `Associació de voluntaris · Penedès i Garraf`; zona derecha con hueco `languageSlot` reservado para `5.4` (sin controles inactivos) y `<Link to="/login">` (`Àrea privada`) con estética coherente con `Button primary` y `aria-current="page"` cuando `/login` está activo.
  - **Nivel inferior:** `<PublicNavigation />`.
- **`PublicNavigation`:** `<nav aria-label="Navegació principal">` (sin `role="menu"`/`menuitem`) con `NavLink` sobre los `7` ítems de `PUBLIC_MAIN_NAV_ITEMS` ([routePaths.ts](../frontend/src/app/routePaths.ts)).
  - **Estados:** normal (`--color-text-secondary`), hover (`--color-surface-subtle` + `--color-text`), `focus-visible` (`--focus-width` `--color-focus`) y página activa (`--color-text`, `font-weight-bold`, borde inferior `--color-primary` reservado de `2px` para evitar saltos y `aria-current="page"`, con `end` en `/`).
  - **Responsive provisional:** hasta la tarea `5.3.4` (menú móvil definitivo), los enlaces se envuelven en varias filas en `320px`/`375px` manteniendo altura táctil `>= 44 px` y cero scroll horizontal.
  - **Preparación i18n:** `brandName`, `brandSubtitle`, `navItems`, `navLabel`, `privateAreaLink` y `languageSlot` configurables por props.

---

## 10. Menú móvil responsive (`MobileNavigation`, Tarea 5.3.4)

- **Aprobación previa:** cabecera de escritorio (`PublicHeader` + `PublicNavigation`) aprobada visualmente el `05/12/2026`.
- **Breakpoint (`48rem` / `768px`):** por debajo de `48rem` se oculta la navegación horizontal (`display: none`) y se muestra el botón hamburguesa (`44×44px`, `type="button"`, `aria-expanded`, `aria-controls`, `aria-label` `Obrir el menú de navegació` / `Tancar el menú de navegació`); desde `48rem` se muestra la cabecera de escritorio aprobada y se oculta el panel móvil.
- **Panel desplegable en flujo normal ([MobileNavigation.tsx](../frontend/src/components/layout/MobileNavigation/MobileNavigation.tsx)):** fondo blanco (`--color-surface`), comparte `PUBLIC_MAIN_NAV_ITEMS` y `PRIVATE_AREA_LINK` (`Àrea privada` -> `/login`) sin duplicar inventario, y usa `hidden={!isOpen}` + renderizado condicional interior para que los enlaces ocultos nunca reciban foco por teclado.
- **Gestión de apertura, cierre y foco:**
  - Cierra al seleccionar cualquier enlace (incluida la ruta activa), al pulsar el logotipo, al pulsar fuera de `<header>`, al navegar atrás/adelante o al cruzar el breakpoint `48rem` mediante `matchMedia` (con limpieza de listener, sin `localStorage`).
  - Al pulsar `Escape`, cierra el menú y devuelve el foco al botón hamburguesa; sin `focus trap` para mantener el orden natural de `Tab` y el acceso a `SkipLink`.
- **Limitación pendiente:** se mantiene registrada como pendiente la comprobación visual real en navegador de `prefers-reduced-motion: reduce`.

---

## 11. Pie de página público (`PublicFooter`, Tarea 5.3.5)

- **Aprobación previa:** menú móvil (`MobileNavigation`) aprobado visualmente el `05/12/2026`.
- **Estructura ([PublicFooter.tsx](../frontend/src/components/layout/PublicFooter/PublicFooter.tsx)):** `<footer>` en flujo normal (sin `fixed` ni `sticky`) sobre fondo `--color-surface-subtle` con `Container variant="public"`:
  - **Columna 1 (Identitat):** `<Link to="/">` con `Logo` (`compact`, `md`, `decorative`), `VoluntaCAAD`, `Associació de voluntaris · Penedès i Garraf` y descripción genérica provisional.
  - **Columna 2 (`Col·labora`):** `Voluntariat` (`/voluntariat`), `Fes-te soci` (`/socis`), `Donacions` (`/socis` provisional hasta implementar `5.7`; posteriormente podrá enlazar a `/socis#donacions`), `Acollides` (`/acollides`) y `Adopcions` (`/adopcions`).
  - **Columna 3 (`Informació`):** `Contacte` (`/contacte`), `Documents` (`/documents`) y `Àrea privada` (`/login`).
  - **Banda inferior:** divisor `--color-border` y copyright dinámico `© {new Date().getFullYear()} VoluntaCAAD`.
- **Responsive y accesibilidad:** `1` columna centrada en `< 40rem`, `2` columnas de enlaces desde `40rem` y `3` columnas desde `48rem`; objetivos táctiles `>= 44px`, enlaces subrayados (no solo color), `focus-visible` y dos `<nav>` diferenciados (`Col·labora` e `Informació`).
- **Pendiente de validación antes del despliegue público:** datos de contacto institucionales, redes sociales oficiales (`socialLinks` no se renderiza mientras esté vacío) y documentos legales (`Avís legal`, `Política de privacitat` via `legalLinks`), además de la comprobación visual real de `prefers-reduced-motion: reduce` y la futura internacionalización (`5.4`).

### Correcciones visuales del footer (`FOOT-001` a `FOOT-004`, Tarea 5.3.5.2 — pendientes de aprobación visual)

| Incidencia | Causa identificada | Corrección aplicada en [PublicFooter.module.css](../frontend/src/components/layout/PublicFooter/PublicFooter.module.css) | Medición antes → después |
|---|---|---|---|
| `FOOT-001` | `min-height: 44px` en `.link` + `padding-block` y `gap` amplios generaban excesiva separación visual vertical en escritorio. | Eliminado `padding-block` extra en `.link`, `line-height: var(--leading-tight)` (`17.5px`), `gap: var(--space-1)` (`4px`) y `min-height: 1.75rem` (`28px`) desde `48rem` (manteniendo `44px` en móvil). | Altura de enlace en escritorio: `44px` → `28px` (`4px` gap). |
| `FOOT-002` | Enlaces percibidos demasiado altos por el bloque `44px` con `leading-normal` (`21px`). | Confirmado `--text-sm` (`14px`) en enlaces, `--text-base` (`16px`) en títulos y ajustado `line-height` a `--leading-tight` (`17.5px`). | Tipografía `14px` (`17.5px` línea). |
| `FOOT-003` | Altura total en escritorio de `380px` (`padding-block: 32px/24px`, `gap: 24px`, enlaces de `44px`). | Compactados `padding-block` (`var(--space-6)` / `var(--space-5)`: `24px` / `20px`), `gap` interno (`16px`), banda inferior (`12px`) y enlaces de `28px`. | Altura a `1440×900`: `380px` → `276px`. |
| `FOOT-004` | En `320px`–`390px` los bloques `Col·labora` e `Informació` se apilaban en `1` columna (`725px`–`755px`). | Reorganizado `.linkColumns` en `repeat(2, minmax(0, 1fr))` desde móvil (`320px`+), sin cortar textos ni provocar scroll horizontal. | Altura a `390px`/`375px`/`320px`: `725px`/`725px`/`755px` → `495px`/`495px`/`522.5px` (`2` columnas de enlaces). |
| `FOOT-005` (`5.3.5.4`) | Decisión definitiva de alineación del copyright: centrado en móvil (`< 48rem`) y alineado a la izquierda en escritorio (`>= 48rem`). | Restaurada la regla `.bottomBar` (`flex-direction: row; justify-content: space-between; text-align: start;`) dentro de `@media (min-width: 48rem)`. | Escritorio alineado a la izquierda (`x` alineado con `Container public`) y móvil centrado (`0px` desviación). |
| `FOOT-006` (`5.3.5.4`) | Los enlaces del footer en móvil mantenían `44px` de altura mínima, alargando innecesariamente el pie (`495px`–`522.5px`). | Unificado `.link` a `min-height: 1.75rem` (`28px`) en todas las resoluciones (eliminada regla redundante en `48rem`), conservando `gap: 4px`, `font-size: 14px` y crecimiento multilínea. | Altura en `390px`/`375px`/`320px`: `495px`/`495px`/`522.5px` → `415px`/`415px`/`442.5px` (`276px` a `1440px`); objetivos `>= 59.88×28px` (WCAG 2.2 AA 2.5.8). |
| `FOOT-007` | Los enlaces del footer presentaban demasiado peso visual por la combinación de `font-weight-medium` y subrayado permanente. | Ajustado `.link` a `font-weight: var(--font-weight-regular)` (`400`) y `text-decoration: none` en reposo, mostrando subrayado en `:hover` y `:focus-visible` junto al indicador de foco. | Enlaces ligeros (`400`, sin subrayado en reposo, subrayado en hover/foco) manteniendo `28px`, `4px` gap y estructura intacta. |
| `FOOT-008` | Distribución horizontal desequilibrada de las columnas del footer en escritorio al usar `1.4fr 2fr` con `repeat(2, minmax(0, 1fr))` en `.linkColumns`. | En `@media (min-width: 48rem)`: `.columns` ajustado a `minmax(0, 1.5fr) minmax(0, 1fr)` y `.linkColumns` a `grid-template-columns: auto auto; justify-content: space-between; gap: var(--space-6);`. | Primera columna a la izquierda, `Col·labora` en posición intermedia equilibrada e `Informació` alineada al límite derecho de `Container public` (aprobada el `05/12/2026`). |
| `FOOT-009` | Enlaces del footer percibidos como demasiado grandes, oscuros y separados verticalmente en escritorio y móvil. | Nuevo token `--color-text-muted: #78675a` (`4.57:1` sobre `#f1ebe5` en [tokens.css](../frontend/src/styles/tokens.css); `#7B6A5D` daba `4.37:1`); encabezados `.columnTitle` a `--text-sm` (`14px`); enlaces `.link` a `--text-xs` (`12px`), `line-height: 1.333` (`~16px`), `min-height: 1.5rem` (`24px`), `.linkList` con `gap: 0` y `.linkList li { display: flex; }`. | Enlaces `12px`/`24px` (`gap: 0px`, `>= 51.09×24px` WCAG 2.2 AA 2.5.8); altura del footer: `276px` → `237.5px` (`1440px`/`768px`), `415px` → `376.5px` (`390px`/`375px`) y `442.5px` → `404px` (`320px`) (aprobada el `05/12/2026`). |
| `FOOT-010` (`5.5.6.2`) | Armonización cromática del footer con la nueva identidad visual de la cabecera y cierre de la Home (`DEC-FE-008`). | Fondo de `.footer` cambiado a `--color-surface` (`#FFFFFF`) conservando `border-top` `--color-border`; marca bicolor `Volunta` (`--color-text` `#493B32`) + `<span className={styles.brandAccent}>CAAD</span>` (`--color-accent-raspberry-strong` `#A32960`) en [PublicFooter.tsx](../frontend/src/components/layout/PublicFooter/PublicFooter.tsx); `.link:hover` y `.link:focus-visible` actualizados a `--color-accent-raspberry-strong` con subrayado y sin fondo ni desplazamiento. | Contrastes sobre `#FFFFFF`: `Volunta`/títulos `10.74:1`, `CAAD`/hover `6.90:1`, texto secundario `6.74:1`, enlaces normal `--color-text-muted` `5.40:1`; distribución, alturas y responsive `FOOT-001`–`FOOT-009` intactos (aprobada visualmente el `06/12/2026`). |

> **Excepción documentada en `PublicFooter`:** el objetivo táctil global `--touch-target-min` (`44px`) sigue vigente en toda la aplicación; únicamente los enlaces secundarios del footer aplican la excepción local `min-height: 1.5rem` (`24px`) cumpliendo WCAG 2.2 AA 2.5.8 (`>= 24×24px`). `PublicFooter` (`FOOT-001` a `FOOT-009`, con decisión final `FOOT-005`: copyright a la izquierda en escritorio y centrado en móvil) aprobado visualmente de forma definitiva el `05/12/2026`.

---

## Componentes públicos y variantes de acento (Fase 5.5)

- **Variantes de acento en [Button.tsx](../frontend/src/components/ui/Button/Button.tsx) y [Button.module.css](../frontend/src/components/ui/Button/Button.module.css) (`DEC-FE-007`, Tarea `5.5.4.1`):**
  - `accentPrimary`: fondo y borde `--color-accent-raspberry-strong` (`#A32960`), texto `--color-text-inverse` (`#FFFFFF`, `6.90:1`), `:hover` `--color-accent-raspberry-hover` (`#861F4E`, `9.05:1`), manteniendo `--focus-width`/`--color-focus` y `--touch-target-min` (`44px`).
  - `accentSecondary`: fondo `transparent`, borde y texto `--color-accent-raspberry-strong` (`5.83:1` sobre beige, `6.90:1` sobre blanco), `:hover` `--color-accent-raspberry-soft` (`#FCE8F0`).
  - `accentSage` (Tarea `5.5.6`, aprobada visualmente): fondo y borde `--color-accent-sage-strong` (`#41664A`), texto `--color-text-inverse` (`#FFFFFF`, `6.51:1`), `:hover` `--color-accent-sage-hover` (`#33523B`, `8.71:1`, manteniendo texto blanco sin regresión `UI-001`).
  - `accentInverse` (Tarea `5.5.6.1`, aprobada visualmente el `06/12/2026`): variante para acciones sobre fondos oscuros; fondo y borde `--color-surface` (`#FFFFFF`), texto `--color-accent-raspberry-strong` (`#A32960`, `6.90:1`), `:visited` en `#A32960`, `:hover` fondo `--color-accent-raspberry-soft` (`#FCE8F0`) con texto `#A32960` (`5.89:1`, sin regresión `UI-001`) y `:focus-visible` con contorno blanco `--color-text-inverse` y `outline-offset: var(--space-1)` (`6.90:1` sobre `#A32960`).
  - Las variantes previas (`primary`, `secondary`, `soft`, `ghost`, `danger`) se conservan sin cambios; `HomeHeroSection` y `PublicCtaBand` reutilizan estas clases sobre `<Link>` semánticos sin anidar botones ni enlaces.
  - **Corrección `UI-001` (`5.5.4.2`, `06/12/2026`):** `a:hover` en [base.css](../frontend/src/styles/base.css#L52-L54) (`color: var(--color-primary-hover)`, especificidad `0,1,1`) sobrescribía el texto de enlaces `<Link>` con clases de botón (`0,1,0`) al no redeclarar `color` en `:hover:not(:disabled)`. Resuelto en origen declarando `color` explícito con tokens en `:hover:not(:disabled)` para las `9` variantes de [Button.module.css](../frontend/src/components/ui/Button/Button.module.css) (`primary`, `secondary`, `soft`, `ghost`, `danger`, `accentPrimary`, `accentSecondary`, `accentSage`, `accentInverse`).
- **[PublicLinkCard.tsx](../frontend/src/components/public/PublicLinkCard/PublicLinkCard.tsx) y [PublicIcons.tsx](../frontend/src/components/public/icons/PublicIcons.tsx) (`DEC-FE-007`, Tarea `5.5.5`, aprobada visualmente):**
  - Tarjeta de enlace público reutilizable (`<Link>` de React Router) sobre `Card.module.css` con variantes `raspberry`, `sage`, `amber` y `blue`: banda superior de `5 px` (`--color-accent-*`), fondo suave (`--color-accent-*-soft`), caja de icono blanca `52×52 px`, título `<h3>` y flecha `ArrowRightIcon` en variante oscura (`--color-accent-*-strong`), y descripción en `--color-text`.
  - Una única parada `Tab`, `aria-labelledby`, `aria-describedby`, `:hover` discreto en borde/sombra sin desplazamiento vertical, `:focus-visible` nítido y `8` iconos SVG lineales propios (`PawIcon`, `HomeIcon`, `CollaborationIcon`, `HeartIcon`, `ArrowRightIcon`, `UserIcon`, `ChatHeartIcon`, `MailIcon`) con `aria-hidden="true"` y `focusable="false"`.
- **[PublicCtaBand.tsx](../frontend/src/components/public/PublicCtaBand/PublicCtaBand.tsx), [HomeCaadSection.tsx](../frontend/src/pages/public/home/HomeCaadSection.tsx) (`5.5.6`) y [HomeContactSection.tsx](../frontend/src/pages/public/home/HomeContactSection.tsx) (`5.5.6.1`, aprobadas visualmente el `06/12/2026`):**
  - Banda institucional / CTA reutilizable sobre `PageSection` (`spacing="normal"`, `container="public"` o modo `contained` para el catálogo DEV), con `tone="sage" | "raspberry"`, `layout="horizontal" | "centered"` y `ctaIconLeft` opcional.
  - Variante `sage` (`layout="horizontal"`): fondo `--color-accent-sage-soft` (`#E9F1E7`), vertical en `< 48rem` y horizontal de 3 columnas desde `48rem` con `CollaborationIcon` y botón `accentSage`.
  - Variante `raspberry` (`layout="centered"`): fondo `--color-accent-raspberry-strong` (`#A32960`), composición centrada en todos los tamaños con `max-width: var(--container-reading)`, icono circular blanco `64×64 px` (`ChatHeartIcon` en `#A32960`), `<h2>` y descripción blancos (`6.90:1`) y CTA `/contacte` `accentInverse` con `MailIcon` y `ArrowRightIcon` (`100 %` ancho en `< 48rem`, ajustado al contenido en `>= 48rem`, altura `46 px`).
- **Refinamiento público `DEC-FE-008` (`5.5.4.3`) y persistencia adaptativa `HEADER-001` (`5.5.6.3` + `5.5.6.3.1`, aprobadas visualmente el `06/12/2026`):**
  - [PublicHeader.tsx](../frontend/src/components/layout/PublicHeader/PublicHeader.tsx), [useCompactHeader.ts](../frontend/src/components/layout/PublicHeader/useCompactHeader.ts) y [PublicHeader.module.css](../frontend/src/components/layout/PublicHeader/PublicHeader.module.css): borde superior `4 px` `--color-accent-raspberry-strong`, marca `VoluntaCAAD` bicolor, botón `/login` (`accentPrimary` + `UserIcon`) y segunda fila en `--color-accent-raspberry-soft` en estado normal (`137 px` escritorio / `77–131 px` móvil). En `HEADER-001` ampliado pasa a `position: sticky; top: 0; z-index: var(--z-sticky); box-shadow: var(--shadow-sm)` y compacta sin duplicar DOM (`data-compact="true"`) con histéresis `96/24 px` y protección de páginas cortas (`180 px`): `69 px` (1 fila blanca con `grid-row: 1` explícito en CSS Grid para evitar auto-colocación en dos filas, `-49,6 %`) en `>= 80rem` (`1280 px+`), `98 px` (2 filas compactas, `-28,5 %`) en `48rem`–`79.99rem` (`768`–`1279 px`) y `57 px` (1 fila compacta, `-26,0 %` a `-56,5 %`) en `< 48rem` con `CA/ES` y `Àrea privada` accesibles dentro de [MobileNavigation.tsx](../frontend/src/components/layout/MobileNavigation/MobileNavigation.tsx). `ResizeObserver` sobre `.chrome` mantiene `--public-header-offset` sincronizado para `scroll-padding-top` en [base.css](../frontend/src/styles/base.css) y `max-height` en [MobileNavigation.module.css](../frontend/src/components/layout/MobileNavigation/MobileNavigation.module.css); `.skip-link` en [accessibility.css](../frontend/src/styles/accessibility.css) usa `position: fixed; z-index: var(--z-toast)`.
  - [PublicNavigation.module.css](../frontend/src/components/layout/PublicNavigation/PublicNavigation.module.css) y [MobileNavigation.module.css](../frontend/src/components/layout/MobileNavigation/MobileNavigation.module.css) (**`UI-002`, `5.5.4.3.1`):** descartadas las pastillas redondeadas y fondos de hover; estado normal con texto `--color-text` sobre fondo transparente y borde reservado de `3 px` transparente; hover inactivo solo en `--color-accent-raspberry-strong` sobre fondo transparente; estado activo (`aria-current="page"`) y activo+hover con texto `--color-accent-raspberry-strong` negrita, fondo transparente e indicador rectangular de `3 px` (`border-bottom` en escritorio, `border-inline-start` en móvil), `1` fila desde `48rem` (`I18N-001`).
  - [LanguageSelector.module.css](../frontend/src/components/ui/LanguageSelector/LanguageSelector.module.css): estado activo en `--color-accent-raspberry-strong` manteniendo negrita, subrayado y `44×44 px`.
