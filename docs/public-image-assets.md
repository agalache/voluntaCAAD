# Recursos gráficos públicos — Fase 5.5 (Tarea 5.5.3)

**Fecha:** 06/12/2026
**Estado:** Integrado en `HomeHeroSection` (exclusivo `DEV` local, excluido de Git y `PRE`/`PRO`, con fallback institucional automático en clon limpio — `AUD-5.5-001`)

---

## 1. Decisiones visuales aprobadas (`5.5.2` y evolución `5.5.4`–`5.5.6.2`)

- **Home (`/`):** `4` secciones definitivas (`Hero institucional`, `4 tarjetas de colaboración`, `Banda institucional CAAD`, `CTA de contacto`).
- **Hero:** texto a la izquierda y una única fotografía estática a la derecha en escritorio; en móvil, **texto primero e imagen después**. Sin carrusel ni animaciones.
- **Tarjetas de colaboración:** iconos SVG lineales, sin fotografías (`4` columnas desde `1280 px`, `2×2` en `768`–`1279 px`, `1` en móvil).

---

## 2. Inventario de fotografías originales (`local-data/images/public/`)

Los cuatro archivos originales permanecen intactos y sin modificar en `local-data/images/public/` (fuera de Git):

| Archivo original | Formato | Resolución (`px`) | Relación de aspecto | Orientación | Peso exacto | Uso asignado | Estado de autorización |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `rubi-hero.png` | PNG (RGB, 8-bit, sin alfa) | `1448 × 1086` | `4:3` | Horizontal | `3.307.124` bytes (`3,15 MiB`) | **Home Hero (`5.5`)** | Autorizado su uso por los voluntarios (`06/12/2026`); mantenida solo en `DEV` hasta revisar antes del despliegue la publicación de las versiones retocadas |
| `pocho-voluntariado.png` | PNG (RGB, 8-bit, sin alfa) | `1448 × 1086` | `4:3` | Horizontal | `2.637.027` bytes (`2,51 MiB`) | Reservada Fase `5.6` | Permanece solo en `local-data/` |
| `floyd-voluntariado.png` | PNG (RGB, 8-bit, sin alfa) | `1448 × 1086` | `4:3` | Horizontal | `3.480.025` bytes (`3,32 MiB`) | Reservada Fase `5.6` | Permanece solo en `local-data/` |
| `perros-paseo.png` | PNG (RGB, 8-bit, sin alfa) | `1448 × 1086` | `4:3` | Horizontal | `3.428.448` bytes (`3,27 MiB`) | Reservada Fase `5.6` | Permanece solo en `local-data/` |

- **Metadatos EXIF originales:** sin bloques EXIF ni geolocalización detectados mediante `sips -g all` (`72 dpi`, `RGB`, `8-bit`).

---

## 3. Optimización de la imagen principal (`rubi-hero.png`)

### Herramienta y procedimiento
- **Redimensionado:** `/usr/bin/sips --resampleHeightWidth` (CoreGraphics nativo de macOS) manteniendo exactamente la relación `4:3` sin ampliar por encima de `1448 × 1086`.
- **Codificación WebP y limpieza de metadatos:** `Google Chrome 158.0.8127.108` (`--headless=new`, `<canvas>.toDataURL('image/webp', quality)`), que reescribe exclusivamente los píxeles `sRGB` en un contenedor `RIFF/WEBP` sin EXIF, XMP ni datos GPS (`quality: 0.75` para `480` y `768`; `quality: 0.73` para `1200`).
- **Nota de entorno:** `cwebp`, `ffmpeg`, `magick` y `Pillow` no estaban instalados en el entorno local.

### Resultados obtenidos (`frontend/src/assets/images/home/`)

| Archivo optimizado | Formato | Resolución (`px`) | Relación | Peso exacto | Objetivo orientativo | Reducción vs original (`3.307.124 B`) |
| --- | --- | --- | --- | --- | --- | --- |
| `hero-rubi-480.webp` | WebP (`sRGB`) | `480 × 360` | `4:3` | `40.112` bytes (`39,17 KiB`) | `< 50 KB` | **`-98,79 %`** |
| `hero-rubi-768.webp` | WebP (`sRGB`) | `768 × 576` | `4:3` | `98.348` bytes (`96,04 KiB`) | `< 100 KB` | **`-97,03 %`** |
| `hero-rubi-1200.webp` | WebP (`sRGB`) | `1200 × 900` | `4:3` | `204.224` bytes (`199,44 KiB`) | `< 200 KB` | **`-93,82 %`** |

- **Validación visual:** comprobadas las tres versiones; nitidez natural, sin deformaciones ni artefactos visibles en pelaje, rostro ni vegetación.

---

## 4. Estrategia de integración responsive (`5.5.4` — implementada en DEV)

La imagen se implementa en [HomeHeroPhoto.tsx](../frontend/src/pages/public/home/HomeHeroPhoto.tsx) y [heroPhotoSources.ts](../frontend/src/pages/public/home/heroPhotoSources.ts) mediante carga diferida exclusiva de `DEV` (`import.meta.env?.DEV` en [HomeHeroSection.tsx](../frontend/src/pages/public/home/HomeHeroSection.tsx)) combinada con `import.meta.glob('../../../assets/images/home/hero-rubi-*.webp', { eager: true, import: 'default' })` (`AUD-5.5-001`):
- Los archivos `frontend/src/assets/images/home/*.webp` están excluidos de Git en [`.gitignore`](../.gitignore) mientras esté pendiente la revisión final de versiones retocadas antes del despliegue.
- En el entorno local de la responsable (con los `.webp` presentes), `DEV` renderiza la fotografía optimizada de Rubi.
- En un **clon limpio desde Git** (sin `.webp` locales) o en compilaciones `PRE`/`PRO`, se muestra automáticamente el bloque institucional alternativo con `Logo` `variant="icon"` sin fallos de TypeScript, Vite ni ejecución.

- **Atributos aplicados:**
  - `src={heroRubi768}` (respaldo por defecto).
  - `srcSet={`${heroRubi480} 480w, ${heroRubi768} 768w, ${heroRubi1200} 1200w`}`
  - `sizes="(max-width: 47.99rem) calc(100vw - 2rem), (max-width: 71.99rem) 42vw, 30rem"`
  - `width={1200}` y `height={900}` + `aspect-ratio: 4 / 3` y `object-fit: cover` en [HomeHeroSection.module.css](../frontend/src/pages/public/home/HomeHeroSection.module.css).
  - `decoding="async"` y `fetchPriority="high"` (sin `loading="lazy"`).
- **Verificación en navegador `DEV` (`1440×900`):** 1 única petición de imagen (`hero-rubi-1200.webp`, `204.224` bytes, `200 OK`), caja renderizada `494×370.5 px` (`4:3` exacto).

---

## 5. Textos alternativos (`i18n`, integrados en `5.5.4` bajo `pages.home.hero.imageAlt`)

- **Catalán (`ca.json`):**
  > `Una voluntària comparteix un moment d'afecte amb un gos del CAAD durant un passeig.`
- **Castellano (`es.json`):**
  > `Una voluntaria comparte un momento de cariño con un perro del CAAD durante un paseo.`
