# Sistema de Diseño e Identidad Visual (VoluntaCAAD)

> **Estado:** Decisiones consolidadas como **APROBADAS** (`DEC-FE-003`, `DEC-FE-004` y política CSS obligatoria, Tareas `5.2.1`–`5.2.2`).

## 1. Logotipo oficial (`DEC-FE-004` — APROBADA)

- **Archivo origen:** `local-data/prototype/Logo.jpg` (`1080 x 1080 px`, JPEG sRGB, `72 dpi`, sin canal alfa, `77.874` bytes).
- **Limitaciones detectadas en el JPG original:**
  1. Presenta un **artefacto de captura** (barra vertical gris en el borde superior derecho).
  2. Márgenes blancos ligeramente asimétricos y compresión JPEG alrededor del texto fino inferior (`"Associació de voluntaris - Penedès i Garraf"`), que pierde legibilidad por debajo de `64 px`.
  3. No se dispone de archivo vectorial original (`SVG`/`PDF`) ni de codificador WebP instalado en el entorno actual (`sips`/`Swift ImageIO`/`Python` generan PNG e ICO sin pérdidas, no WebP).
- **Reglas de conservación:** limpieza y optimización mediante procesamiento de imagen sin redibujar, sin IA generativa y sin alterar proporciones ni textos originales; distinguir el fondo exterior de los blancos internos del diseño.
- **Formatos gráficos incorporados (Tarea `5.2.3`):**
  - `frontend/src/assets/logo/logo-full.png` (`960×960 px`, PNG RGBA transparente).
  - `frontend/src/assets/logo/logo-compact.png` (`256×256 px`, PNG RGBA transparente).
  - `frontend/src/assets/logo/logo-icon.png` (`512×512 px`, PNG RGBA transparente, sin texto curvo pequeño).
  - `frontend/public/favicon.ico` (`16/32/48 px`, ICO PNG).
  - `frontend/public/apple-touch-icon.png` (`180×180 px`, PNG sobre `#FAF8F5`).
  - **Mejora posterior pendiente:** generar variantes `.webp` (`logo-full.webp`, `logo-compact.webp`) cuando se autorice `cwebp` o un codificador compatible.
- **Reglas de uso del logotipo sobre fondos (aprobadas):**
  - **Fondos recomendados:** `#FFFFFF`, `#FAF8F5`, `#F1EBE5`.
  - **Fondo permitido (menos recomendable):** `#CAB296`.
  - **Prohibido:** utilizar directamente el logotipo sobre el marrón oscuro `#6B5849` (sobre superficies oscuras se colocará siempre una superficie clara `#FFFFFF` o `#FAF8F5` detrás del logotipo).

---

## 2. Paleta corporativa y funcional aprobada (`DEC-FE-003` — APROBADA, WCAG 2.2 AA)

Sustituye por completo al rosa anterior (`#D00070`). **El color no será el único indicador de estados o clasificaciones.**

### Colores corporativos y de superficie
- `#837163` — Marrón corporativo (iconografía, acentos y bordes de controles: `4.66:1` sobre `#FFFFFF`, `4.40:1` sobre `#FAF8F5`).
- `#CAB296` — Arena corporativo (`5.28:1` con texto `#493B32`).
- `#6B5849` — Color principal / acción primaria (`6.74:1` con `#FFFFFF`; `6.36:1` sobre `#FAF8F5`, apto para texto secundario).
- `#59483C` — Hover principal (`8.69:1` con `#FFFFFF`).
- `#493B32` — Texto principal (`10.13:1` sobre `#FAF8F5`, `10.74:1` sobre `#FFFFFF`, `9.08:1` sobre `#F1EBE5`).
- `#78675A` — Texto secundario atenuado `--color-text-muted` (`4.57:1` sobre `#F1EBE5`, enlaces secundarios del footer `FOOT-009`).
- `#F1EBE5` — Beige suave.
- `#FAF8F5` — Fondo general.
- `#FFFFFF` — Superficies y tarjetas.
- `#E4D9CD` — Divisores decorativos (`1.39:1` sobre blanco: uso exclusivamente decorativo).

### Colores funcionales aprobados (todos `PASS WCAG 2.2 AA >= 4.5:1`)
- **Éxito:** texto `#167D42` sobre fondo `#E5F7EB` (`4.66:1`).
- **Advertencia:** texto `#985414` sobre fondo `#FFF1DD` (`5.22:1`).
- **Error:** texto `#B42318` sobre fondo `#FCE8E6` (`5.58:1`).
- **Información:** texto `#315A8D` sobre fondo `#E5EDF9` (`5.98:1`).
- **Neutro:** texto `#55515B` sobre fondo `#EEEDF0` (`6.63:1`).
- **Clasificación GPP:** texto `#96245D` sobre fondo `#F8E3EE` (`6.36:1`).

## 2 bis. Política CSS obligatoria

- **CSS escrito desde cero:** el prototipo es solo referencia visual/funcional.
- **Obligatorio:** CSS nativo, CSS Modules, variables CSS centralizadas (`tokens.css`, `reset.css`, `base.css`, `accessibility.css`), *mobile-first*, `@media (min-width: ...)`, baja especificidad, accesibilidad WCAG 2.2 AA y arquitectura preparada para modo sénior.
- **Prohibido:** `!important`, copiar CSS del prototipo, estilos inline estáticos, parches o sobrescrituras correctivas, duplicaciones injustificadas, selectores de alta especificidad, colores hardcodeados en componentes y CSS obsoleto.

---

## 3. Tipografía, Espaciados, Breakpoints y Design Tokens (`frontend/src/styles/tokens.css`)

- **Tipografía:** `--font-sans: 'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif` (sin descargas externas).
- **Escala tipográfica (`rem` + `clamp()`):** `--text-xs` (`0.75rem` / 12 px), `--text-sm` (`0.875rem` / 14 px), `--text-base` (`1rem` / 16 px), `--text-lg` (`1.125rem` / 18 px), `--text-xl` (`1.25rem` / 20 px), `--text-2xl` (`1.5rem` / 24 px), `--text-3xl` (`clamp(1.625rem, 2.5vw, 2rem)`), `--text-4xl` (`clamp(2rem, 3.5vw, 2.5rem)`), `--text-5xl` (`clamp(2.25rem, 4.5vw, 3rem)`).
- **Escala de espaciados (base `4 px = 0.25 rem`):** `--space-0` (`0`), `--space-1` (`0.25rem`), `--space-2` (`0.5rem`), `--space-3` (`0.75rem`), `--space-4` (`1rem`), `--space-5` (`1.25rem`), `--space-6` (`1.5rem`), `--space-8` (`2rem`), `--space-10` (`2.5rem`), `--space-12` (`3rem`), `--space-16` (`4rem`), `--space-20` (`5rem`).
- **Radios, bordes y sombras:** `--radius-sm`..`--radius-2xl` (`4..24 px`) y `--radius-full` (`9999px`), `--border-width-default: 1px`, `--focus-width: 2px`, `--focus-offset: 2px`, `--shadow-sm/md/lg` con `--shadow-color`.
- **Layout y capas `z-index`:** `--container-public` (`72rem`), `--container-reading` (`46rem`), `--gutter-inline`, `--touch-target-min` (`2.75rem` / 44 px), `--z-base` (`1`), `--z-sticky` (`100`), `--z-dropdown` (`200`), `--z-overlay` (`300`), `--z-modal` (`400`), `--z-toast` (`500`).
- **Breakpoints convencionales (*mobile-first*, `min-width`):** `40rem` (`640px`), `48rem` (`768px`), `64rem` (`1024px`), `80rem` (`1280px`).

### Ejemplo de uso desde un CSS Module
```css
.button {
  min-height: var(--touch-target-min);
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-md);
  background-color: var(--color-primary);
  color: var(--color-text-inverse);
}

.button:hover:not(:disabled) {
  background-color: var(--color-primary-hover);
}
```

---

## 4. Responsive (*Mobile-First*), Accesibilidad y Futuro Modo Sénior

- **Enfoque *mobile-first*:** estilos base diseñados para móvil (`320px+`), ampliando progresivamente con `@media (min-width: ...)` en `40rem` (`640px`), `48rem` (`768px`), `64rem` (`1024px`) y `80rem` (`1280px`) mediante CSS Grid y Flexbox.
- **Accesibilidad:** `:focus-visible` de alto contraste (`>= 3px` offset), objetivos táctiles `>= 44x44 px`, `prefers-reduced-motion: reduce` en `accessibility.css`, y navegación por teclado completa.
- **Preparación para el futuro modo sénior (sin implementar aún):** sobreescritura centralizada de tokens bajo `[data-senior-mode="true"]` aumentando `--font-size-*`, `--touch-target-min` (`>= 52px`), `--space-*` y refuerzo de contrastes.

---

## 5. Catálogo de componentes reutilizables

La especificación completa de los **15 componentes base implementados** en `frontend/src/components/ui/` (`Logo`, `Button`, `Card`, `Badge`, `SectionHeading`, `FormField`, `Input`, `Select`, `Textarea`, `Checkbox`, `Alert`, `LoadingState`, `EmptyState`, `ErrorState`, `LanguageSelector`) y los componentes pendientes para rutas y web pública se detalla en [ui-components.md](ui-components.md).

| Componente | Responsabilidad | Estado | Variantes principales |
|---|---|---|---|
| `Logo` | Render del logotipo optimizado + `alt` accesible | Implementado (`ui/`) | `full`, `compact`, `icon`; tamaños `sm/md/lg/xl` |
| `Button` | Acción interactiva accesible (`type="button"` por defecto) | Implementado (`ui/`) | `primary`, `secondary`, `soft`, `ghost`, `danger`; `sm/md/lg` |
| `Card` | Contenedor de contenido con superficie y borde | Implementado (`ui/`) | `default`, `subtle`, `outlined`, `elevated` |
| `Badge` | Etiqueta semántica de estado o clasificación | Implementado (`ui/`) | `success`, `warning`, `error`, `info`, `neutral`, `gpp` |
| `SectionHeading` | Encabezado de sección con descripción y acciones | Implementado (`ui/`) | `level` `1..4`, `align` `start/center` |
| `FormField`, `Input`, `Select`, `Textarea`, `Checkbox` | Campos y controles de formulario enlazados por contexto | Implementado (`ui/`) | Validación `invalid`, `hint`, `error`, `required` |
| `Alert` | Aviso contextual con anuncio estático o `live` | Implementado (`ui/`) | `info`, `success`, `warning`, `error`; `live` `off/polite/assertive` |
| `LoadingState`, `EmptyState`, `ErrorState` | Estados estándar de carga, vacío y error recuperable | Implementado (`ui/`) | `compact`, icono/acciones, `onRetry` |
| `Container`, `PageSection`, `SkipLink` | Contenedores de ancho, bandas de sección y enlace de salto | Implementado (`layout/`) | `Container`: `public/reading/fluid`; `PageSection`: `default/surface/subtle/accent`, `compact/normal/generous` |
| `PublicHeader`, `PublicNavigation` | Cabecera pública de dos niveles y navegación horizontal de escritorio | Implementado y aprobado (`05/12/2026`) | Enlace a `/login`, estados `normal/hover/focus-visible/active`, flujo normal no fijo |
| `MobileNavigation` | Menú móvil desplegable accesible bajo `48rem` (`768px`) | Implementado y aprobado (`05/12/2026`) | Botón hamburguesa `44×44px`, panel en flujo normal, `Escape`, `matchMedia` |
| `PublicFooter` | Pie institucional común de 3 columnas y banda inferior | Implementado y aprobado (`05/12/2026`, `FOOT-001`–`FOOT-006`) | Fondo `--color-surface-subtle`, `Col·labora`, `Informació`, `2` cols móvil / `3` cols escritorio, enlaces `28px`, copyright izquierda escritorio / centrado móvil |
| `LanguageSelector` | Selector de idioma `CA`/`ES` | Pendiente (5.4) | — |
| `HeroSection`, `ActivityCard`, `CallToAction`, `Steps`, `Accordion`, `Modal` | Bloques de contenido público y diálogos | Pendiente (5.5+) | — |

### Catálogo visual interactivo en desarrollo (Tarea 5.2.6)
- **Acceso exclusivo DEV:** `http://localhost:5173/?view=design-system` mediante [DesignSystemPage.tsx](../frontend/src/dev/design-system/DesignSystemPage.tsx) e importación condicional bajo `import.meta.env.DEV` en [main.tsx](../frontend/src/main.tsx) (excluido por completo de los chunks de `build:pre` y `build:pro`).
- **Contenido:** `13` secciones que cubren tokens reales (`tokens.css`), contraste calculado en navegador, variantes de los `14` componentes reales, playground de `Button`, formulario ficticio con validación local y conmutador de estados.
- **Revisión visual (`5.2.6.2`):** corregidas las incidencias `REV-001` (muestras visuales reales y criterios WCAG por combinación, incluyendo Neutro y GPP), `REV-002` (documentación de recursos, resoluciones y pesos de `full`/`compact`/`icon`) y `REV-003` (`width: fit-content` en `.button` para respetar `fullWidth={false}` en contenedores flex/grid). Detalle completo en [ui-components.md](ui-components.md).
- **Consolidación de aprobaciones (`05/12/2026`):** identidad visual, logotipo oficial, design tokens, `14` componentes UI, catálogo visual (`13` secciones), correcciones `REV-001`–`REV-003` y zoom al `200%` (validado manualmente por la responsable del proyecto). Informe completo en [phase-5.2-validation.md](validation/phase-5.2-validation.md).
