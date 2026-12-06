# Análisis funcional y visual de la página de inicio (`Home`) — Fase 5.5 (Tarea 5.5.1)

**Fecha:** 06/12/2026
**Estado:** Análisis completado (sin implementación; pendiente de definición y aprobación en **5.5.2**)
**Referencias base:** `local-data/prototype/Prototype.html` (solo análisis), `local-data/prototype/Logo.jpg`, [prototype-analysis.md](prototype-analysis.md), [functional-specification.md](functional-specification.md), [design-system.md](design-system.md), [ui-components.md](ui-components.md), [frontend-architecture.md](frontend-architecture.md), [internationalization.md](internationalization.md), [routing.md](routing.md)

---

## 1. Resumen y contradicciones resueltas con decisiones aprobadas

En el prototipo original (`local-data/prototype/Prototype.html`, función `publicContent()` → `case 'inicio'`, línea 599), la página de inicio pública tiene una estructura clara de **3 secciones** dentro de `<main>` (además de cabecera y pie comunes ya implementados en la Fase 5.3/5.4):

1. **Contradicciones con decisiones aprobadas (prevalece lo aprobado):**
   - **Idioma:** el prototipo solo está en castellano; la especificación exige **catalán (`ca`) como idioma predeterminado** y castellano (`es`) como alternativo.
   - **Paleta e identidad visual:** el prototipo utiliza rosa (`#D00070`, `#FFF0F7`) y emojis de marca (`🐾 Volunta caad`); la aplicación definitiva utiliza la paleta cálida corporativa en `tokens.css` (`--palette-brown-*`, `--palette-sand-400`, `--palette-canvas-50`, `--palette-beige-200`) y los activos oficiales de [Logo.tsx](../frontend/src/components/ui/Logo/Logo.tsx).
   - **Selector simulado de rol (`#public-role-switch`):** eliminado de la cabecera pública en `5.3`; sustituido por el enlace destacado `Àrea privada` (`/login`) y el `LanguageSelector` (`CA | ES`).
   - **CSS *desktop-first* e imperativo:** el prototipo usa `@media (max-width: 1150px)` y `@media (max-width: 720px)` con `451` `!important`; la Home definitiva se construirá *mobile-first* con CSS Modules, tokens de [tokens.css](../frontend/src/styles/tokens.css), `0 !important` y `0` estilos inline estáticos.
   - **Rutas en catalán:** las rutas internas del prototipo (`voluntariado`, `acogidas`, `socios`, `adopta`, `documentos`, `contacto`) corresponden a las rutas definitivas ya consolidadas (`/voluntariat`, `/acollides`, `/socis`, `/adopcions`, `/documents`, `/contacte`).

---

## 2. Inventario de secciones reales de la Home (en orden original)

> No existen secciones de estadísticas, contadores numéricos, testimonios ni galerías fotográficas en la Home del prototipo original. Cualquier ampliación de ese tipo se trata aparte en el apartado 9.

### Sección 1 — `home-hero`: Cabecera principal (*Hero* institucional)
- **Objetivo:** presentar en un primer vistazo la misión de VoluntaCAAD, su vínculo con el CAAD Penedès–Garraf y dirigir al visitante hacia el voluntariado o la colaboración económica/material.
- **Contenido original (ES):**
  - *Eyebrow:* `Asociación de voluntariado · Penedès–Garraf`
  - *H1:* `Más momentos fuera de las jaulas. Más oportunidades.`
  - *Subtítulo (`lead`):* `Unimos personas que quieren mejorar el bienestar de los animales del CAAD Penedès-Garraf y acompañarlos mientras encuentran una familia.`
  - *Bloque visual derecho (`public-heroart`):* insignia `🐾 Juntos por su bienestar` + ilustración tipográfica con emojis `🐕 🐈` sobre fondo degradado.
- **Acciones y destinos:**
  1. Botón primario: `Quiero ser voluntario/a` → `/voluntariat`
  2. Botón secundario (*outline*): `Cómo colaborar` → `/socis`
- **Comportamiento en escritorio:** rejilla asimétrica de 2 columnas (`1.16fr / 0.84fr` en prototipo), texto a la izquierda y bloque visual a la derecha.
- **Comportamiento en móvil:** 1 columna; en el prototipo el bloque visual pasa arriba (`order: -1`) con botones apilados al 100% de ancho. *(En mobile-first conviene validar en `5.5.2` si la imagen/visual precede al H1 o lo sigue para priorizar la lectura del H1).*
- **Dependencias:** ruta `/voluntariat`, ruta `/socis`, icono/ilustración o fotografía autorizada si sustituye al bloque de emojis.
- **Pendiente de validar:** redacción definitiva CA/ES del H1 y subtítulo; si el bloque visual derecho mantiene un recurso gráfico con `Logo`/ilustración o fotografía real autorizada.

### Sección 2 — `home-collaboration`: Rejilla de vías de ayuda (`¿Cómo puedes ayudar?`)
- **Objetivo:** ofrecer un mapa claro de las 6 áreas públicas de la asociación con acceso directo a cada página temática.
- **Contenido original (ES):**
  - *H2:* `¿Cómo puedes ayudar?`
  - *Introducción:* `Hay muchas formas de aportar tiempo, apoyo o recursos.`
  - *6 tarjetas (`public-grid`):*
    1. **Voluntariado** (`🐾`): `Paseos, socialización en gateras, actividades y difusión de adopciones.` → enlace `Descubrir más →` a `/voluntariat`
    2. **Casas de acogida** (`🏠`): `Un hogar temporal puede ser fundamental para los animales que más lo necesitan.` → `/acollides`
    3. **Socios y donaciones** (`💗`): `Apoya el bienestar animal con aportaciones económicas o materiales.` → `/socis`
    4. **Adopción** (`🐕`): `Conoce cómo iniciar una adopción responsable a través del CAAD.` → `/adopcions`
    5. **Documentación** (`📄`): `Consulta los documentos de la asociación cuando estén disponibles.` → `/documents`
    6. **Contacto** (`✉️`): `¿Tienes preguntas? Estamos aquí para orientarte.` → `/contacte`
- **Comportamiento en escritorio:** 3 columnas × 2 filas (`repeat(3, minmax(0, 1fr))`).
- **Comportamiento en móvil / tablet:** 1 columna en móvil estrecho; recomendable 2 columnas en tablet (`>= 48rem`) y 3 columnas en escritorio (`>= 64rem`).
- **Pendiente de validar:** confirmar si los 6 títulos y descripciones se mantienen tal cual en CA/ES y si se sustituyen los emojis (`🐾`, `🏠`, `💗`, `🐕`, `📄`, `✉️`) por iconografía SVG accesible coherente con el sistema de diseño.

### Sección 3 — `home-caad-band`: Banda institucional de cierre (`Un proyecto independiente...`)
- **Objetivo:** aclarar la naturaleza independiente sin ánimo de lucro de VoluntaCAAD en coordinación con el CAAD y ofrecer un último CTA de participación.
- **Contenido original (ES):**
  - *H3 (en prototipo, o `H2` semántico si sigue al bloque anterior):* `Un proyecto independiente, en coordinación con el CAAD`
  - *Descripción:* `Somos una asociación sin ánimo de lucro y colaboramos con el centro en favor de los animales.`
- **Acción y destino:** botón `Participa` → `/voluntariat`.
- **Comportamiento en escritorio:** banda horizontal flex/grid con texto a la izquierda y botón a la derecha.
- **Comportamiento en móvil:** 1 columna con texto arriba y botón debajo a ancho completo o accesible (`>= 44×44px`).
- **Pendiente de validar:** confirmar texto definitivo en CA/ES (especialmente denominación oficial: `CAAD Penedès` vs `CAAD Penedès–Garraf`).

---

## 3. Análisis de contenidos e información pendiente

| Bloque | Tipo | Reutilizable | Pendiente de confirmación (`5.5.2`) |
| --- | --- | --- | --- |
| Subtítulo territorial (`Penedès–Garraf` vs `Penedès i Garraf`) | Institucional | Sí (ya en `header.brandSubtitle`) | Unificar criterio territorial en CA/ES |
| Claim Hero + subtítulo | Presentación | Sí como borrador base | Aprobación editorial CA/ES por la responsable |
| 6 tarjetas de ayuda | Navegación temática | Sí (alineadas con `navigation.*`) | Revisión de tono y precisión de `Documentación` (sin documentos aún publicados) |
| Banda independencia CAAD | Institucional | Sí | Confirmación de texto oficial |
| Estadísticas / cifras (socios, voluntarios, perros, adopciones, cuotas, horarios, IBAN) | **Inexistente en Home** | N/A | **No inventar** ni extraer cifras de D1 demo |

---

## 4. Inventario de imágenes de la Home y activos disponibles

1. **En la Home del prototipo (`Prototype.html`, línea 599):**
   - **Número de `<img>` en Home:** **`0`**.
   - Los únicos elementos visuales de la Home son **emojis nativos** (`🐾`, `🐕`, `🐈`, `🏠`, `💗`, `📄`, `✉️`) y fondos CSS con degradado radial/lineal.
   - *(Las 3 etiquetas `<img>` presentes en `Prototype.html` corresponden exclusivamente al área privada de informes/galería `v32` mediante `${m.url}` / `${preview.url}`).*
2. **Activos gráficos reales ya disponibles en el repositorio:**
   - Origen privado en local: `local-data/prototype/Logo.jpg` (JPEG, `1080×1080 px`, `~76 KB`).
   - Activos procesados y versionados en `frontend/src/assets/logo/`:
     - `logo-compact.png` (`256×256 px`, PNG RGBA, `~65 KB`) — usado en cabecera/pie.
     - `logo-icon.png` (`512×512 px`, PNG RGBA, `~132 KB`) — apto como emblema gráfico sin texto si el Hero usa composición de marca.
     - `logo-full.png` (`960×960 px`, PNG RGBA, `~480 KB`) — logotipo completo oficial.
3. **Conclusión de imágenes para `5.5.2`:** no descargar imágenes externas ni usar fotos privadas de perros/voluntarios sin autorización explícita. La Home puede resolverse en `5.5` con una composición gráfica accesible basada en `tokens.css` y `logo-icon.png` (o fotografía institucional autorizada cuando se aporte).

---

## 5. Arquitectura actual y reutilización de componentes

### Componentes existentes reutilizables directamente
- **Layout (`frontend/src/components/layout/`):**
  - `PublicLayout` (ya envuelve `/` con `SkipLink`, `PublicHeader`, `<main id="main-content">`, `PublicFooter`).
  - `PageSection` (`background="default" | "surface" | "subtle"`, `spacing="compact" | "normal" | "spacious"`, `container="public" | "reading" | "none"`).
  - `Container` (`variant="public"` `72rem`, `reading` `48rem`, `fluid`).
- **UI (`frontend/src/components/ui/`):**
  - `SectionHeading` (`level={2|3}`, `title`, `description`, `actions`).
  - `Card` (`variant="elevated" | "outlined" | "subtle"`, `padding="sm" | "md" | "lg"`).
  - `Button` (`variant="primary" | "secondary" | "ghost"`, `size="md" | "lg"`, `fullWidth`) o enlaces `<Link>` estilizados con clases de botón/enlace accesible para navegación entre rutas. *(Nota: si el CTA navega a otra ruta `/voluntariat` o `/socis`, debe renderizarse semánticamente como `<Link to="...">` y no como `<button>` con `navigate()`, manteniendo accesibilidad nativa de enlace).*
  - `Badge` (`variant="info" | "neutral" | ...`) para etiquetas breves como el *eyebrow* o distintivo institucional.
  - `Logo` (`variant="icon" | "full"`, `size="lg" | "xl"` si se incorpora en el bloque visual del Hero).

### Propuesta de componentes nuevos (sin crear aún)
- **A. Componentes UI genéricos:** ninguno necesario salvo valorar en `5.5.2` un `ActionLink` / variante `asChild` o utilidad compartida si varios enlaces públicos necesitan apariencia de botón (`Button` actualmente renderiza `<button>`).
- **B. Componentes públicos reutilizables (`frontend/src/components/public/`):**
  - `PublicCtaBand`: banda de llamada a la acción institucional reutilizable en Home (`/`, `/acollides`, `/adopcions`), compuesta con `PageSection` o `Card`, título, texto y enlace primario (`Link`).
- **C. Componentes específicos de Home (`frontend/src/pages/public/home/` o `frontend/src/components/public/home/`):**
  - `HomeHeroSection`: sección Hero con *eyebrow*, `h1`, descripción, 2 acciones (`Link` a `/voluntariat` y `/socis`) y bloque visual derecho accesible (`aria-hidden` si es decorativo o `alt` si es informativo).
  - `HomeHelpGridSection`: título (`SectionHeading`), subtítulo y rejilla de 6 `Card` enlazadas a sus rutas públicas (`/voluntariat`, `/acollides`, `/socis`, `/adopcions`, `/documents`, `/contacte`).

---

## 6. Navegación, acciones e internacionalización (`i18n`)

### Acciones de Home y correspondencia con rutas actuales
Todas las acciones de la Home apuntan a **rutas ya existentes y activas** en [routePaths.ts](../frontend/src/app/routePaths.ts):

| Acción / Tarjeta en Home | Ruta destino | Estado actual |
| --- | --- | --- |
| CTA primario Hero / CTA banda cierre / Tarjeta Voluntariado | `/voluntariat` | Activa (provisional hasta `5.6`) |
| CTA secundario Hero / Tarjeta Socios y donaciones | `/socis` | Activa (provisional hasta `5.7`) |
| Tarjeta Casas de acogida | `/acollides` | Activa (provisional hasta `5.8`) |
| Tarjeta Adopción | `/adopcions` | Activa (provisional hasta `5.8`) |
| Tarjeta Documentación | `/documents` | Activa (provisional hasta `5.8`) |
| Tarjeta Contacto | `/contacte` | Activa (provisional hasta `5.9`) |

> No se requiere crear ninguna ruta nueva, formulario nuevo, login ni pasarela de pago en `5.5`.

### Claves i18n previstas (reutilizando existentes)
- **Reutilizar:** `navigation.volunteering`, `navigation.foster`, `navigation.membership`, `navigation.adoptions`, `navigation.documents`, `navigation.contact`, `common.logoAlt`.
- **Nuevas claves propuestas bajo `pages.home.*` (en `ca.json` y `es.json` en `5.5.2`/`5.5.3`):**
  - `pages.home.hero.eyebrow`, `title`, `lead`, `primaryCta`, `secondaryCta`, `visualBadge`, `visualAlt`
  - `pages.home.help.title`, `description`, `discoverMore`
  - `pages.home.help.cards.{volunteering,foster,membership,adoptions,documents,contact}.{title,description}`
  - `pages.home.caadBand.{title,description,cta}`

---

## 7. Análisis responsive y propuesta *mobile-first*

- **Móvil (`< 48rem` / `< 768px`):**
  - Pila vertical de 1 columna (`gap: var(--space-6)`).
  - En el Hero, texto primero (`h1` visible sin desplazamiento) o bloque visual compacto arriba según decisión en `5.5.2`; botones de acción a ancho completo (`min-height: 44px`).
  - Rejilla de tarjetas de ayuda en 1 columna (`grid-template-columns: 1fr`), tarjetas con área táctil clara y enlaces `>= 44px` de altura.
  - Banda institucional CAAD en 1 columna.
- **Tablet (`>= 48rem` / `768px`):**
  - Rejilla de 6 tarjetas en **2 columnas** (`repeat(2, minmax(0, 1fr))`), evitando tarjetas demasiado estrechas en `768px`.
  - Banda CAAD en 2 zonas (texto izquierda, CTA derecha).
- **Escritorio (`>= 64rem` / `1024px`):**
  - Hero en **2 columnas** (`minmax(0, 1.15fr) minmax(0, 0.85fr)`), dentro de `Container variant="public"` (`72rem`).
  - Rejilla de 6 tarjetas en **3 columnas × 2 filas** (`repeat(3, minmax(0, 1fr))`).
  - Banda CAAD horizontal centrada dentro de `PageSection`.

---

## 8. Wireframes textuales propuestos

### A. Escritorio (`>= 64rem` / `1024px`)

```text
+-----------------------------------------------------------------------+
| PublicHeader (Logo + Subtítulo + [CA|ES] + Àrea privada + 7 enlaces)  |
+-----------------------------------------------------------------------+
| PageSection (default / subtle) · Container public (72rem)             |
| +-----------------------------------+ +-----------------------------+ |
| | [Eyebrow: Associació Penedès...]  | |  [Insignia institucional]   | |
| | H1: Més moments fora de les       | |                             | |
| |     gàbies. Més oportunitats.     | |  Bloque gráfico cálido /    | |
| | Lead: Unim persones que volen...  | |  Logo icon / Foto autoritz. | |
| | [Vull ser voluntari/a] [Col·lab.] | |                             | |
| +-----------------------------------+ +-----------------------------+ |
+-----------------------------------------------------------------------+
| PageSection (surface) · Container public (72rem)                      |
| H2: Com pots ajudar?                                                  |
| Subtítol: Hi ha moltes maneres d'aportar temps, suport o recursos.    |
| +------------------+ +------------------+ +------------------+        |
| | Voluntariat      | | Cases d'acollida | | Socis i donacions|        |
| | Descipció breu   | | Descripció breu  | | Descripció breu  |        |
| | Descobrir més -> | | Descobrir més -> | | Descobrir més -> |        |
| +------------------+ +------------------+ +------------------+        |
| +------------------+ +------------------+ +------------------+        |
| | Adopció          | | Documentació     | | Contacte         |        |
| | Descripció breu  | | Descripció breu  | | Descripció breu  |        |
| | Descobrir més -> | | Descobrir més -> | | Descobrir més -> |        |
| +------------------+ +------------------+ +------------------+        |
+-----------------------------------------------------------------------+
| PageSection (subtle) · Container public (72rem)                       |
| +-------------------------------------------------------------------+ |
| | H2: Un projecte independent, en coordinació amb el CAAD           | |
| | Text breu associació sense ànim de lucre...         [ Participa ] | |
| +-------------------------------------------------------------------+ |
+-----------------------------------------------------------------------+
| PublicFooter (Marca + Col·labora + Informació + Donacions + Canals)   |
+-----------------------------------------------------------------------+
```

### B. Móvil (`320px`–`48rem`)

```text
+-------------------------------------+
| PublicHeader (Logo + [CA|ES] + Menú)|
+-------------------------------------+
| Hero (1 columna)                    |
| [Eyebrow]                           |
| H1: Més moments fora de les gàbies  |
| Lead: Unim persones...              |
| [     Vull ser voluntari/a     ]    |
| [        Com col·laborar       ]    |
| +---------------------------------+ |
| | Bloque visual compacto (opcion.)| |
| +---------------------------------+ |
+-------------------------------------+
| Com pots ajudar? (1 columna)        |
| +---------------------------------+ |
| | Voluntariat · Descobrir més ->  | |
| +---------------------------------+ |
| | Cases d'acollida · Descobrir -> | |
| +---------------------------------+ |
| | Socis i donacions · Descobrir ->| |
| +---------------------------------+ |
| | Adopció · Descobrir més ->      | |
| +---------------------------------+ |
| | Documentació · Descobrir més -> | |
| +---------------------------------+ |
| | Contacte · Descobrir més ->     | |
| +---------------------------------+ |
+-------------------------------------+
| Banda CAAD (1 columna)              |
| H2: Un projecte independent...      |
| Text breu...                        |
| [           Participa          ]    |
+-------------------------------------+
| PublicFooter (1 columna)            |
+-------------------------------------+
```

---

## 9. Historial de decisiones (`5.5.2`) y evolución aprobada (`5.5.4.1`–`5.5.6.3.1`)

### Decisiones iniciales (`5.5.2`) y evolución posterior aprobada
- **Estructura general:** planteada inicialmente en `5.5.2` con `3` secciones (`Hero`, `6` tarjetas y `Banda CAAD`); evolucionada y **aprobada definitivamente** en `5.5.4.1`–`5.5.6.2` con **`4` secciones de contenido** (`HomeHeroSection`, `HomeHelpGridSection` de **`4` tarjetas**, `HomeCaadSection` y `HomeContactSection`) más cabecera persistente adaptativa (`HEADER-001`) y footer blanco armonizado (`FOOT-010`).
- **Hero institucional:** texto a la izquierda y una única fotografía estática a la derecha (sin carrusel ni animaciones); en móvil, texto primero e imagen después.
- **Imagen principal del Hero:** seleccionada `rubi-hero.png` y optimizada en `5.5.3` como `hero-rubi-480.webp`, `hero-rubi-768.webp` y `hero-rubi-1200.webp` (excluidas de Git en `.gitignore` y resueltas de forma opcional en `DEV` mediante `import.meta.glob` con fallback institucional para clones limpios; véase [public-image-assets.md](public-image-assets.md)).
- **Tarjetas de colaboración (`5.5.5`):** consolidadas en `4` tarjetas temáticas (`Voluntariat`, `Cases d'acollida`, `Socis i donacions`, `Adopcions`) con iconos SVG lineales (`4×1` desde `80rem` / `1280 px`, `2×2` en `48rem`–`79.99rem` y `1` columna en móvil).

### Propuestas opcionales separadas (sin aprobación)
- Añadir un aviso informativo breve sobre el enlace al Área privada (`/login`) para socios ya registrados.

### Pendiente antes de publicar en producción
- Confirmar la redacción editorial definitiva CA/ES y formalizar la autorización de publicación de las fotografías antes del despliegue en producción.

---

## 10. Plan de implementación actualizado

1. **`5.5.2` (completada):** aprobados los contenidos y la estructura visual de la Home.
2. **`5.5.3` (completada):** optimizada `rubi-hero.png` en tres versiones WebP (`480`, `768`, `1200`) y documentada la estrategia responsive y textos alternativos en [public-image-assets.md](public-image-assets.md).
3. **`5.5.4`, `5.5.4.1`, `5.5.4.2` (`UI-001`), `5.5.4.3` (`DEC-FE-008`), `5.5.4.3.1` (`UI-002`) y `5.5.4.3.2` (aprobadas visualmente):**
   - Ampliada la paleta en [tokens.css](../frontend/src/styles/tokens.css), resuelta `UI-001` en `Button.module.css` y `UI-002` en `PublicNavigation`/`MobileNavigation` (indicador rectangular de `3 px`).
   - En `5.5.4.3.2`, [HomeHeroSection.tsx](../frontend/src/pages/public/home/HomeHeroSection.tsx) adopta fondo `--color-accent-raspberry-soft` (`#FCE8F0`) con insignia blanca (`#FFFFFF`), marco blanco (`8 px`), hover blanco en CTA secundario y transición ondulada hacia [HomeHelpGridSection.tsx](../frontend/src/pages/public/home/HomeHelpGridSection.tsx) en `--color-surface` (`#FFFFFF`) con `<h2>` en `--text-3xl`.
   - **Espaciado vertical Hero → `Com pots ajudar?`:** escritorio `200 px` → `124 px` (**`-38,0 %`**); móvil `120 px` → `80 px` (**`-33,3 %`**).
4. **`5.5.5` (aprobada visualmente):**
   - Creado [PublicLinkCard.tsx](../frontend/src/components/public/PublicLinkCard/PublicLinkCard.tsx) con variantes cromáticas `raspberry`, `sage`, `amber` y `blue` (`DEC-FE-007`, banda superior de `5 px`, icono en caja blanca `52×52 px`, título `<h3>`, descripción en `--color-text` y flecha decorativa inferior derecha), reutilizando `Card.module.css`, e iconografía lineal propia en [PublicIcons.tsx](../frontend/src/components/public/icons/PublicIcons.tsx).
   - Creado inventario tipado [homeHelpCards.ts](../frontend/src/pages/public/home/homeHelpCards.ts) y [HomeHelpGridSection.tsx](../frontend/src/pages/public/home/HomeHelpGridSection.tsx) integrados en [HomePage.tsx](../frontend/src/pages/public/HomePage.tsx): `1` col móvil (`< 48rem`), `2×2` tablet/portátil (`48rem`–`79.99rem`), `4×1` escritorio amplio (`>= 80rem` / `1280px`).
5. **`5.5.6` (aprobada visualmente):**
   - Creado el componente reutilizable [PublicCtaBand.tsx](../frontend/src/components/public/PublicCtaBand/PublicCtaBand.tsx) (`tone="sage"`, `layout="horizontal"`) y la sección específica [HomeCaadSection.tsx](../frontend/src/pages/public/home/HomeCaadSection.tsx) debajo de `HomeHelpGridSection` en [HomePage.tsx](../frontend/src/pages/public/HomePage.tsx).
   - Fondo `--color-accent-sage-soft` (`#E9F1E7`), borde recto, icono circular blanco (`CollaborationIcon`), eyebrow en mayúsculas, `<h2>` en `--text-3xl` verde natural oscuro (`#41664A`, `5.65:1`), descripción en `--color-text` (`9.31:1`) y enlace CTA `/voluntariat` con variante `Button` `accentSage` (`#41664A` `6.51:1`, hover `#33523B` `8.71:1`).
6. **`5.5.6.1` (aprobada visualmente):**
   - Ampliado [PublicCtaBand.tsx](../frontend/src/components/public/PublicCtaBand/PublicCtaBand.tsx) con `tone="raspberry"`, `layout="centered"` y `ctaIconLeft` (sin alterar `tone="sage"`), añadidos `ChatHeartIcon` y `MailIcon` en [PublicIcons.tsx](../frontend/src/components/public/icons/PublicIcons.tsx), y variante `accentInverse` en [Button.tsx](../frontend/src/components/ui/Button/Button.tsx) + [Button.module.css](../frontend/src/components/ui/Button/Button.module.css) (blanco sobre `#A32960` `6.90:1`, hover `#FCE8F0` `5.89:1`, `:focus-visible` blanco separado).
   - Creada [HomeContactSection.tsx](../frontend/src/pages/public/home/HomeContactSection.tsx) e integrada al final de [HomePage.tsx](../frontend/src/pages/public/HomePage.tsx) (`1` `<h1>`, `3` `<h2>`, `4` `<h3>`: Hero → 4 tarjetas → Banda CAAD → CTA Contacto → Footer).
   - Añadidas `3` claves `pages.home.contactBand.{title,description,cta}` en `ca.json`/`es.json` (`78` claves por idioma).
7. **`5.5.6.2` (`FOOT-010` — armonización estética del footer, aprobada visualmente):**
   - [PublicFooter.tsx](../frontend/src/components/layout/PublicFooter/PublicFooter.tsx) y [PublicFooter.module.css](../frontend/src/components/layout/PublicFooter/PublicFooter.module.css) adoptan fondo `--color-surface` (`#FFFFFF`), línea superior discreta `--color-border`, marca bicolor `Volunta` (`#493B32`, `10.74:1`) + `CAAD` (`#A32960`, `6.90:1`) coherente con la cabecera y enlaces en `--color-text-muted` (`5.40:1`) con hover/foco en `#A32960` + subrayado (`6.90:1`), conservando intactas `FOOT-001`–`FOOT-009`.
   - **Plan cromático definitivo de la Home:** Cabecera `#FFFFFF` + Nav `#FCE8F0` → Hero `#FCE8F0` (onda) → 4 tarjetas `#FFFFFF` → Banda CAAD `#E9F1E7` → CTA Contacto `#A32960` → Footer `#FFFFFF`.
8. **`5.5.6.3` y `5.5.6.3.1` (`HEADER-001` — cabecera pública persistente y compactación adaptativa, aprobada visualmente):**
   - Cabecera sticky (`position: sticky; top: 0; z-index: var(--z-sticky); box-shadow: var(--shadow-sm)`) con compactación adaptativa mediante [useCompactHeader.ts](../frontend/src/components/layout/PublicHeader/useCompactHeader.ts) (histéresis `96/24 px`, protección de páginas cortas `180 px`, sin duplicar DOM): `137 → 69 px` (1 fila blanca con `grid-row: 1` en `>= 80rem` / `1280 px+`, `-49,6 %`), `137 → 98 px` (2 filas compactas en `768`–`1279 px`, `-28,5 %`) y `77–131 → 57 px` (1 fila en móvil con `CA/ES` y `Àrea privada` dentro del menú móvil con scroll interno).
9. **`5.5.7`–`5.5.9` (auditoría final de Fase 5.5 completada; lista para `5.5.10` commit):**
   - Resueltas `AUD-5.5-001` (exclusión en `.gitignore` de `frontend/src/assets/images/home/*.webp` + carga opcional segura con `import.meta.glob` en [HomeHeroPhoto.tsx](../frontend/src/pages/public/home/HomeHeroPhoto.tsx) y [heroPhotoSources.ts](../frontend/src/pages/public/home/heroPhotoSources.ts), verificada desde cero con `npm ci`, `133` pruebas, `4` builds y arranque `DEV` en copia limpia sin archivos privados) y `AUD-5.5-002` (eliminación del token sin uso `--color-surface-warm` y actualización de muestras en el catálogo `DEV`). Validada en `15` viewports (`320`–`1920 px` incluidos `767/768` y `1279/1280 px`, `667×375` y `1024×500`) en `CA` y `ES`.
