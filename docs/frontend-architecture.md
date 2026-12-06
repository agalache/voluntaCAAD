# Arquitectura Frontend Propuesta (`frontend/`)

> **Estado:** Decisiones consolidadas como **APROBADAS** (`DEC-FE-001` a `DEC-FE-006`, Tarea `5.2.1`). Incluye **requisitos técnicos obligatorios** de estilos, responsive, accesibilidad y calidad CSS aplicables a todas las fases.

## 1. Estructura propuesta para `frontend/src/`

```text
frontend/src/
  app/
    navigationHelpers.ts    # Implementado (5.3.6): títulos dinámicos, ScrollPositionStore acotado y anclas
    NavigationManager.tsx   # Implementado (5.3.6): scroll, historial POP, anclas y foco en #main-content
    routePaths.ts           # Implementado (5.3.1-5.3.6): constantes de rutas, navegación y títulos
    router.tsx              # Implementado (5.3.1-5.3.6): React Router (BrowserRouter + rutas DEV condicionales)
  assets/
    logo/                   # Versiones optimizadas derivadas de Logo.jpg
  components/
    ui/                     # Implementado (5.2.5): Logo, Button, Card, Badge, SectionHeading, FormField, Input, Select, Textarea, Checkbox, Alert, LoadingState, EmptyState, ErrorState
    layout/                 # Implementado (5.3.2-5.3.5): Container, PageSection, SkipLink, PublicHeader, PublicNavigation, MobileNavigation, PublicFooter; Pendiente (5.4): LanguageSelector
    public/                 # Pendiente (5.5+): HeroSection, ActivityCard, CallToAction, Steps, Accordion
  dev/
    diagnostics/            # Implementado (5.3.1): DiagnosticsPage (/dev/diagnostics, solo DEV)
    design-system/          # Implementado (5.2.6): DesignSystemPage (/dev/design-system, solo DEV)
  layouts/
    PublicLayout.tsx        # Implementado provisional (5.3.1)
    PrivateLayout.tsx       # Reservado para Fases 6-10
  pages/
    public/                 # Implementado provisional (5.3.1): HomePage, VolunteeringPage, FosterPage, MembershipPage, AdoptionsPage, DocumentsPage, ContactPage, LoginPage, NotFoundPage
  features/                 # Módulos funcionales por dominio (Fases 6+)
  i18n/
    ca.json
    es.json
    I18nProvider.tsx
    useTranslation.ts
  services/
    api.ts                  # Existente: reutilizar
    health.ts               # Existente: reutilizar
  styles/
    tokens.css
    reset.css
    base.css
    accessibility.css
  types/
    health.ts               # Existente: reutilizar
```

---

## 2. Rutas públicas y navegación (`DEC-FE-001` — APROBADA)

- **Rutas aprobadas:**
  - `/`
  - `/voluntariat`
  - `/acollides`
  - `/socis` *(integra donaciones; acceso destacado también desde `/`)*
  - `/adopcions`
  - `/documents`
  - `/contacte`
  - `/login`
- **Etiquetas del menú:**
  - **Catalán (predeterminado):** `Inici`, `Voluntariat`, `Acollides`, `Fes-te soci`, `Adopcions`, `Documents`, `Contacte`, `Àrea privada`.
  - **Castellano (alternativo):** `Inicio`, `Voluntariado`, `Acogidas`, `Hazte socio`, `Adopciones`, `Documentos`, `Contacto`, `Área privada`.
- **Requisitos de navegación:** acceso directo por URL, recarga completa, historial atrás/adelante, enlaces compartibles, foco visible con teclado y menú móvil colapsable accesible (sin selector simulado de roles ni rutas privadas sin autenticación real).

### Dependencias frontend aprobadas e instaladas (`DEC-FE-002` — APROBADA, Tarea `5.2.3`)
- `react-router-dom@7.18.7` (`MIT`, `node >= 20`, `react/react-dom >= 18`, compatible con React `19.3.1`).
- `stylelint@18.2.0` (`MIT`, `node ^22.22.2 || ^24.15.0 || >= 26`, compatible con Node `24.23.0`).
- `stylelint-config-standard@41.1.0` (`MIT`, `peer: stylelint ^18.0.0`).
- **Prohibido:** Tailwind, Bootstrap, Material UI, Styled Components u otros frameworks CSS.

---

## 3. Internacionalización (`DEC-FE-005` — APROBADA)

- **Catalán (`ca`) por defecto** y **castellano (`es`) como alternativa**, con cambio inmediato sin recargar, persistencia local de preferencia (conservada al cerrar sesión) y sincronización con `<html lang="ca|es">` y, en fases futuras, con el perfil autenticado del socio en D1.
- **Implementación:** proveedor propio tipado en TypeScript (`I18nProvider`) con `ca.json` y `es.json` (sin librerías externas de traducción). Se añadirán pruebas automatizadas de paridad entre claves de traducción. Véase la especificación técnica completa en [internationalization.md](internationalization.md).
- **Alcance de traducción:** traducir interfaz, estados y contenidos; **no** traducir automáticamente nombres propios, observaciones, informes ni textos libres.

---

## 4. Arquitectura obligatoria de estilos (Requisito técnico obligatorio)

El CSS del prototipo HTML **NO se reutilizará**. Todo el CSS de la aplicación se escribirá **desde cero** bajo estas reglas obligatorias para web pública, login, zona privada, calendario, formularios e informes:

1. **Stack exclusivo:** CSS nativo + **CSS Modules** (`Component.module.css`) + variables CSS centralizadas (`tokens.css`). Prohibido instalar Tailwind, Bootstrap, Material UI o Styled Components.
2. **Capas base implementadas en `frontend/src/styles/` (orden explícito en `index.css`):**
   1. `tokens.css` — Design tokens centralizados (único archivo autorizado para definir colores hex literales corporativos).
   2. `reset.css` — Normalización mínima respetuosa con accesibilidad nativa.
   3. `base.css` — Tipografía, fondo, texto y elementos semánticos globales.
   4. `accessibility.css` — `:focus-visible`, `.visually-hidden`, `.skip-link` y `prefers-reduced-motion` (sin `!important`).
   5. `index.css` — Punto único de entrada importado desde `frontend/src/main.tsx`.
   Los estilos particulares de cada componente o pantalla (como `App.module.css`) se encapsulan en su propio CSS Module.
3. **Prohibiciones estrictas:**
   - **Cero** declaraciones `!important`.
   - **Cero** copias de bloques CSS del prototipo.
   - **Cero** parches de estilos o sobrescrituras para corregir reglas anteriores.
   - **Cero** selectores de alta especificidad o duplicación innecesaria.
   - **Cero** estilos `inline` estáticos (`style={{ ... }}` salvo valores dinámicos técnicamente imprescindibles).
   - **Cero** colores corporativos hardcodeados dentro de componentes (usar exclusivamente variables semánticas de `tokens.css`).
4. **Control de calidad CSS (`frontend/stylelint.config.mjs` + `scripts/check-css-policy.mjs`):**
   - Stylelint extiende `stylelint-config-standard` con `declaration-no-important`, `no-duplicate-selectors`, `declaration-block-no-duplicate-properties`, `block-no-empty`, `color-no-invalid-hex`, `property-no-unknown`, `selector-type-no-unknown`, `selector-max-specificity: '0,3,0'`, `media-feature-range-notation: 'prefix'` y soporte para `:global`/`:local` en CSS Modules.
   - Comandos disponibles: `npm run lint:css` y `npm run lint:all` (`ESLint + Stylelint`).
   - Control complementario sin dependencias en [check-css-policy.mjs](../scripts/check-css-policy.mjs) para detectar `!important`, `stylelint-disable`, estilos inline estáticos `style={{...}}` en TSX y hexadecimales literales fuera de `tokens.css`.

---

## 5. Estrategia API y estado

- **Estado público:** estado local React + `I18nProvider`; sin llamadas innecesarias a D1 desde la web pública (salvo `/api/health` si se expone diagnóstico).
- **Servicios existentes:** reutilizar [api.ts](../frontend/src/services/api.ts), [health.ts](../frontend/src/services/health.ts) y [health.ts](../frontend/src/types/health.ts) como base para las futuras peticiones autenticadas en Fases 6+.

---

## 6. Plan incremental de implementación (Fase 5)

- **5.2:** Sistema de diseño (`tokens.css`, `reset.css`, `base.css`, `accessibility.css`, activos del logo, biblioteca base de 14 componentes UI en [ui-components.md](ui-components.md) y catálogo visual interactivo DEV en `?view=design-system` excluido de PRE/PRO) — **completado y aprobado (`05/12/2026`, ver [phase-5.2-validation.md](validation/phase-5.2-validation.md))**.
- **5.3.1:** Arquitectura de rutas con React Router (`BrowserRouter`, 8 rutas públicas + `*` en catalán, `PublicLayout` provisional, páginas provisionales, reubicación de diagnóstico a `/dev/diagnostics` y catálogo a `/dev/design-system` excluidos de `PRE`/`PRO`, ver [routing.md](routing.md)) — **completado**.
- **5.3.2:** Layout público y contenedores ([PublicLayout.tsx](../frontend/src/layouts/PublicLayout.tsx), `Container`, `PageSection` y `SkipLink` en `frontend/src/components/layout/`, sección `14. Layout i contenidors` en el catálogo `DEV` — ver detalles en [routing.md](routing.md) y [ui-components.md](ui-components.md)) — **completado**.
- **5.3.3:** Cabecera pública de dos niveles y navegación de escritorio (`PublicHeader` y `PublicNavigation` en `frontend/src/components/layout/`, enlace destacado a `/login`, preparación `i18n` — **completado y aprobado visualmente el `05/12/2026`**; actualizada a persistente sticky en `5.5.6.3` / `HEADER-001`).
- **5.3.4:** Menú móvil responsive (`MobileNavigation` bajo breakpoint `48rem` / `768px`, apertura en flujo normal, cierre por enlace/ruta actual/`Escape`/clic exterior/historial/`matchMedia`, gestión de foco y pruebas en navegador — **completado y aprobado visualmente el `05/12/2026`**).
- **5.3.5:** Pie de página público (`PublicFooter` en `frontend/src/components/layout/`, correcciones `FOOT-001` a `FOOT-006` — **aprobado definitivamente el `05/12/2026`**).
- **5.3.6:** Página `404` definitiva (`NotFoundPage`) y comportamiento común de navegación (`document.title`, scroll, anclas, historial `POP` y foco en `#main-content` — ver [routing.md](routing.md)) — **completado**.
- **5.3.7:** Validación visual y funcional de la arquitectura y navegación pública (**completado y consolidado en commit `9e670be`, ver [phase-5.3-validation.md](validation/phase-5.3-validation.md)**).
- **5.4:** Sistema de internacionalización (`ca` por defecto / `es`, `LanguageSelector`, layout bilingüe, formateadores `Intl`, `I18N-001`–`I18N-006` resueltas — **cerrado en commit `f6f4116`**).
- **5.5:** Página de Inicio (`/`) — **implementada, aprobada visualmente y auditada (`5.5.1`–`5.5.9`, lista para commit `5.5.10`)**: `DEC-FE-007`, `DEC-FE-008`, `UI-001`, `UI-002`, `FOOT-010` (footer `#FFFFFF` bicolor) y `HEADER-001` adaptativo (`useCompactHeader` con histéresis `96/24 px`, `137 → 69 px` 1 fila blanca en `>= 80rem`, `137 → 98 px` 2 filas en `48rem`–`79.99rem`, `77–131 → 57 px` en móvil, `ResizeObserver`, `scroll-padding-top` y scroll interno móvil); Hero `#FCE8F0` con carga opcional `import.meta.glob` de fotos locales (`AUD-5.5-001`, reproducible en clon limpio) + onda + `4` tarjetas en `#FFFFFF` + banda CAAD `#E9F1E7` + CTA contacto `#A32960`; `78` claves CA/ES, `133` pruebas en `29` suites y `4` builds correctos.
- **5.6:** Página de Voluntariado (`/voluntariat`).
- **5.7:** Página de Socios y ayudas (`/socis`).
- **5.8:** Páginas de Acogidas (`/acollides`), Adopciones (`/adopcions`) y Documentos (`/documents`).
- **5.9:** Página de Contacto (`/contacte`) y pantalla de Acceso (`/login`).
- **5.10:** Auditoría integral *mobile-first*, responsive, contraste WCAG 2.2 AA, teclado y calidad CSS.
- **5.11:** Validación final, `build` por entornos, commit y push de la Fase 5.
