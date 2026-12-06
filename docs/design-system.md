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

---

## 2.1. Ampliación de la identidad cromática pública (`DEC-FE-007` — 06/12/2026)

- **Motivación:** conservar la calidez neutra corporativa (`#837163`, `#CAB296`, `#F1EBE5`, `#493B32`) e incorporar personalidad visual recuperando el frambuesa del prototipo/chalecos como acento principal público, junto a tres familias temáticas/decorativas (`verde natural`, `mostaza`, `azul`).
- **Tokens añadidos en [tokens.css](../frontend/src/styles/tokens.css) (grupo B, separados de corporativos, funcionales y GPP):**

| Familia | Base (decorativo) | Oscuro (texto / acción / borde) | Suave (fondo) | Hover primario | Uso principal previsto |
| --- | --- | --- | --- | --- | --- |
| **Frambuesa** *(acento público)* | `--color-accent-raspberry` (`#C13C77`) | `--color-accent-raspberry-strong` (`#A32960`) | `--color-accent-raspberry-soft` (`#FCE8F0`) | `--color-accent-raspberry-hover` (`#861F4E`) | Cabecera/navegación, Hero, Voluntariado, CTA de contacto, marca bicolor |
| **Verde natural** | `--color-accent-sage` (`#64856C`) | `--color-accent-sage-strong` (`#41664A`) | `--color-accent-sage-soft` (`#E9F1E7`) | `--color-accent-sage-hover` (`#33523B`) | Casas de acogida, banda institucional CAAD (`accentSage`) |
| **Mostaza** | `--color-accent-amber` (`#D4A04C`) | `--color-accent-amber-strong` (`#88601D`) | `--color-accent-amber-soft` (`#FFF2DA`) | — | Socios y donaciones |
| **Azul** | `--color-accent-blue` (`#628BA5`) | `--color-accent-blue-strong` (`#355E7A`) | `--color-accent-blue-soft` (`#E8F0F7`) | — | Adopciones |

- **Contrastes medidos (WCAG AA >= 4.5:1 texto normal / >= 3:1 UI):**
  - Blanco (`#FFFFFF`) sobre `#A32960`: **`6.90:1`** (`#FFFFFF` sobre hover `#861F4E`: **`9.05:1`**).
  - `#A32960` sobre `#F1EBE5` (beige): **`5.83:1`** | sobre `#FFFFFF`: **`6.90:1`** | sobre `#FAF8F5`: **`6.51:1`** | sobre `#FCE8F0`: **`5.89:1`**.
  - `#41664A` sobre `#E9F1E7`: **`5.65:1`** | `#88601D` sobre `#FFF2DA`: **`5.07:1`** | `#355E7A` sobre `#E8F0F7`: **`6.01:1`**.
  - Texto principal (`#493B32`) sobre `#FCE8F0` (`9.18:1`), `#E9F1E7` (`9.31:1`), `#FFF2DA` (`9.70:1`), `#E8F0F7` (`9.33:1`) y foco `#493B32` sobre `#F1EBE5` (`9.08:1`).
  - Los colores **base** no deben usarse como color de texto normal. No se sustituyen los colores corporativos ni funcionales existentes.

---

## 2.2. Refinamiento estético de la web pública (`DEC-FE-008` — 06/12/2026)

- **Motivación:** diferenciar visualmente la web pública de una aplicación corporativa neutra, acercándola a la calidez y cercanía del prototipo original sin perder el sistema de diseño ni aplicarlo automáticamente a la futura área privada. *(El token provisional `--color-surface-warm: #fff9f5` introducido en `5.5.4.3` fue eliminado en la auditoría `5.5.7` / `AUD-5.5-002` al no tener uso tras aprobarse `#FCE8F0` en `5.5.4.3.2`).*
- **Decisiones visuales aprobadas:**
  - Cabecera superior blanca ahora coronada por línea superior de `4 px` en `--color-accent-raspberry-strong`, marca `VoluntaCAAD` bicolor (`Volunta` marrón + `CAAD` frambuesa sin espacio), botón `Àrea privada` en `accentPrimary` con `UserIcon` (sustituyendo la variante marrón) e idioma activo del `LanguageSelector` en `--color-accent-raspberry-strong`, con persistencia y compactación adaptativa durante el scroll (`HEADER-001` ampliado).
  - Segunda fila de navegación sobre `--color-accent-raspberry-soft` con **indicador inferior rectangular de `3 px`** en `--color-accent-raspberry-strong` sobre fondo transparente y texto frambuesa negrita en estado activo (`UI-002`, descartando la pastilla redondeada y el fondo blanco de hover de la iteración anterior), conservando una única fila desde `48rem` (`I18N-001`) y barra izquierda rectangular de `3 px` en menú móvil.
  - Hero sobre `--color-accent-raspberry-soft` (`#FCE8F0`, opción 2 aprobada en `5.5.4.3.2`) con insignia pill blanca (`#FFFFFF` + `PawIcon`), línea mostaza (`48×4 px`), flecha decorativa (`ArrowRightIcon`) en CTA principal, hover blanco en CTA secundario sobre rosa, marco blanco de `8 px` y decoraciones sutiles (`PawIcon` en `--color-brand` / `HeartIcon` en `--color-accent-raspberry`, ocultas en `< 48rem`) junto a la foto de Rubi, y transición orgánica ondulada SVG hacia `--color-surface` (`#FFFFFF`, fondo de `HomeHelpGridSection`).
- **Plan cromático definitivo aprobado de la Home (`5.5`):**
  1. Cabecera: `#FFFFFF` (línea superior `#A32960`; en compacto `>= 80rem`, `1` sola fila blanca de `69 px`).
  2. Navegación normal / compacta intermedia: `#FCE8F0` (`--color-accent-raspberry-soft`, indicador rectangular `3 px`).
  3. Hero: `#FCE8F0` (`--color-accent-raspberry-soft`, insignia y marco `#FFFFFF`, onda hacia `#FFFFFF`).
  4. Colaboración (`4` tarjetas): `#FFFFFF` (`--color-surface`) con tarjetas `raspberry`, `sage`, `amber` y `blue`.
  5. Banda institucional CAAD: `#E9F1E7` (`--color-accent-sage-soft`) con CTA `accentSage` (`#41664A`, hover `#33523B`).
  6. CTA de contacto: `#A32960` (`--color-accent-raspberry-strong`) con textos `#FFFFFF` y CTA `accentInverse`.
  7. Footer (`FOOT-010`): `#FFFFFF` (`--color-surface`, borde superior `--color-border`, marca bicolor y hover `#A32960`).
- **Contrastes efectivos medidos (`DEC-FE-008` / `5.5.4.3.2`):**
  - Sobre `#FCE8F0`: `#493B32` (**`9.18:1`**), `#6B5849` (**`5.76:1`**), `#A32960` (**`5.89:1`**).
  - Sobre `#FFFFFF`: `#493B32` (**`10.74:1`**), `#6B5849` (**`6.74:1`**), `#A32960` (**`6.90:1`**).
  - `#FFFFFF` sobre `#A32960` (**`6.90:1`**) y sobre `#861F4E` (hover activo, `UI-001` preservada: **`9.05:1`**).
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
| `Button` | Acción interactiva accesible (`type="button"` por defecto) | Implementado (`ui/`) | `primary`, `secondary`, `soft`, `ghost`, `danger`, `accentPrimary`, `accentSecondary`, `accentSage`, `accentInverse`; `sm/md/lg` |
| `Card` | Contenedor de contenido con superficie y borde | Implementado (`ui/`) | `default`, `subtle`, `outlined`, `elevated` |
| `Badge` | Etiqueta semántica de estado o clasificación | Implementado (`ui/`) | `success`, `warning`, `error`, `info`, `neutral`, `gpp` |
| `SectionHeading` | Encabezado de sección con descripción y acciones | Implementado (`ui/`) | `level` `1..4`, `align` `start/center` |
| `FormField`, `Input`, `Select`, `Textarea`, `Checkbox` | Campos y controles de formulario enlazados por contexto | Implementado (`ui/`) | Validación `invalid`, `hint`, `error`, `required` |
| `Alert` | Aviso contextual con anuncio estático o `live` | Implementado (`ui/`) | `info`, `success`, `warning`, `error`; `live` `off/polite/assertive` |
| `LoadingState`, `EmptyState`, `ErrorState` | Estados estándar de carga, vacío y error recuperable | Implementado (`ui/`) | `compact`, icono/acciones, `onRetry` |
| `Container`, `PageSection`, `SkipLink` | Contenedores de ancho, bandas de sección y enlace de salto | Implementado (`layout/`) | `Container`: `public/reading/fluid`; `PageSection`: `default/surface/subtle/accent`, `compact/normal/generous` |
| `PublicHeader`, `PublicNavigation` | Cabecera pública persistente y adaptativa (`HEADER-001` ampliado) | Implementado y aprobado (`06/12/2026`) | `position: sticky; top: 0; z-index: var(--z-sticky); box-shadow: var(--shadow-sm)`; estado normal (`137 px` escritorio / `77–131 px` móvil) y compacto durante scroll (`69 px` 1 fila blanca en `>= 80rem`, `98 px` 2 filas en `48rem`–`79.99rem`, `57 px` 1 fila en `< 48rem`), histéresis `96/24 px` y `--public-header-offset` por `ResizeObserver` |
| `MobileNavigation` | Menú móvil desplegable accesible bajo `48rem` (`768px`) | Implementado y aprobado (`06/12/2026`, `HEADER-001`) | Botón hamburguesa `44×44px`, `max-height: calc(100dvh - var(--public-header-offset))`, `overflow-y: auto`, `CA/ES` y `Àrea privada` integrados en estado compacto sin duplicar controles, `Escape`, `matchMedia` |
| `PublicFooter` | Pie institucional común de 3 columnas y banda inferior | Implementado y aprobado (`06/12/2026`, `FOOT-001`–`FOOT-010`) | Fondo `--color-surface` (`#FFFFFF`), borde superior `--color-border`, marca bicolor `Volunta` (`#493B32`) + `CAAD` (`#A32960`), enlaces `--color-text-muted` con hover/foco `#A32960` + subrayado, `2` cols móvil / `3` cols escritorio, copyright izquierda escritorio / centrado móvil |
| `LanguageSelector` | Selector de idioma `CA`/`ES` | Implementado y aprobado (`06/12/2026`, `DEC-FE-008`) | `CA | ES`, `44×44 px`, activo frambuesa |
| `PublicLinkCard`, `PublicCtaBand` | Tarjetas temáticas y bandas institucionales/CTA públicas (`DEC-FE-007`) | Implementado y aprobado (`06/12/2026`, `public/`) | `PublicLinkCard`: `raspberry/sage/amber/blue`; `PublicCtaBand`: `tone="sage"\|"raspberry"`, `layout="horizontal"\|"centered"`, `ctaIconLeft` |
| `Steps`, `Accordion`, `Modal` | Bloques de contenido público y diálogos | Pendiente (5.6+) | — |

### Catálogo visual interactivo en desarrollo (Tarea 5.2.6)
- **Acceso exclusivo DEV:** `http://localhost:5173/?view=design-system` mediante [DesignSystemPage.tsx](../frontend/src/dev/design-system/DesignSystemPage.tsx) e importación condicional bajo `import.meta.env.DEV` en [main.tsx](../frontend/src/main.tsx) (excluido por completo de los chunks de `build:pre` y `build:pro`).
- **Contenido:** `13` secciones que cubren tokens reales (`tokens.css`), contraste calculado en navegador, variantes de los `14` componentes reales, playground de `Button`, formulario ficticio con validación local y conmutador de estados.
- **Revisión visual (`5.2.6.2`):** corregidas las incidencias `REV-001` (muestras visuales reales y criterios WCAG por combinación, incluyendo Neutro y GPP), `REV-002` (documentación de recursos, resoluciones y pesos de `full`/`compact`/`icon`) y `REV-003` (`width: fit-content` en `.button` para respetar `fullWidth={false}` en contenedores flex/grid). Detalle completo en [ui-components.md](ui-components.md).
- **Consolidación de aprobaciones (`05/12/2026`):** identidad visual, logotipo oficial, design tokens, `14` componentes UI, catálogo visual (`13` secciones), correcciones `REV-001`–`REV-003` y zoom al `200%` (validado manualmente por la responsable del proyecto). Informe completo en [phase-5.2-validation.md](validation/phase-5.2-validation.md).
