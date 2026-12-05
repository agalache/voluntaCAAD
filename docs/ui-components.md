# Biblioteca de Componentes UI Reutilizables (`frontend/src/components/ui/`)

> **Estado:** Implementada y verificada en la **Tarea 5.2.5** (Fase 5 — Base UI sin textos de negocio fijos, sin rutas ni lógica de dominio).

## 1. Principios de diseño y accesibilidad

- **CSS Modules + Design Tokens:** todos los estilos usan exclusivamente variables definidas en [tokens.css](../frontend/src/styles/tokens.css), sin `!important`, sin colores hexadecimales fuera de `tokens.css` y sin estilos `inline` estáticos.
- **Sin texto de negocio codificado:** los componentes genéricos reciben etiquetas, mensajes, descripciones y `alt` por props para poder reutilizarse con cualquier idioma (`ca` / `es`) en fases posteriores.
- **Objetivos táctiles y foco:** los controles interactivos (`Button`, `Input`, `Select`, `Textarea`, `Checkbox`) garantizan `min-height: var(--touch-target-min)` (`2.75rem` / `44 px`) y contorno visible `:focus-visible`.
- **Anuncios accesibles diferenciados:** `Alert` distingue avisos estáticos (`live="off"` por defecto, sin `role="alert"`) de avisos dinámicos (`live="polite"` -> `role="status"`, `live="assertive"` -> `role="alert"`). `LoadingState` expone `role="status"`, `aria-live="polite"` y `aria-busy="true"`; `ErrorState` expone `role="alert"`.

---

## 2. Componentes implementados (14)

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
