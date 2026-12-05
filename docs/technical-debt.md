# Deuda técnica y registro de incidencias de seguridad

Este documento registra la deuda técnica y las incidencias de seguridad pendientes de seguimiento en **VoluntaCAAD**.

## Incidencias de seguridad

### SEC-001 — Vulnerabilidad en dependencia transitiva `ws` (`GHSA-37g9-w4hg-h9qr` / `CVE-2026-140009`)

- **Fecha de detección:** `03/12/2026`
- **Estado:** Abierta (en seguimiento; sin impacto en el código compilado de producción)
- **Severidad:** Alta
- **Dependencia afectada:** `ws` (versiones `8.0.0` – `8.22.2`)
- **Cadena de dependencias:** `wrangler` → `miniflare` → `ws`
- **Versión corregida:** `ws >= 8.23.0`
- **Identificadores:**
  - GitHub Advisory: `GHSA-37g9-w4hg-h9qr`
  - CVE: `CVE-2026-140009`
- **Descripción:** Posible denegación de servicio (DoS) por agotamiento de memoria mediante respuestas `pong` automáticas no acotadas en `ws`.
- **Impacto actual:** Afecta únicamente a `devDependencies` del backend (`wrangler`/`miniflare`) utilizadas en el entorno de desarrollo local. No se incluye en el bundle del frontend ni en el código del Worker desplegado en Cloudflare.
- **Comprobación realizada:** Se verificó que la última versión estable de `wrangler` (`4.170.0`) y `miniflare` (`4.20260730.0`) siguen dependiendo de `ws@8.21.0`, por lo que no existe todavía una actualización compatible sin degradar `wrangler`. No se ha ejecutado `npm audit fix --force`.
- **Acción requerida:** Revisar y resolver esta incidencia antes del primer despliegue, actualizando `wrangler` cuando publique una versión compatible que incorpore `miniflare` con `ws >= 8.23.0` (o mediante `overrides` validado si fuese necesario).

---

## Deuda técnica y elementos pendientes de fases posteriores

- **DEPLOY — Fallback SPA en Cloudflare (`PRE`/`PRO`):** Pendiente de configurar y verificar en infraestructura remota (`not_found_handling: "single-page-application"` en `wrangler.jsonc` o equivalente en Cloudflare Pages) antes del primer despliegue público.
- **ACCESSIBILITY — Zoom integral `200%` y `prefers-reduced-motion: reduce`:** Pendiente de verificación manual sobre la arquitectura completa (`PublicLayout`, cabecera, menú móvil, footer y `NotFoundPage`), comprobación real de movimiento reducido y auditoría integral de accesibilidad futura.
- **ASSETS — Conversión opcional PNG a WebP:** Optimización diferida para los activos gráficos del logotipo (`logo-full.png`, `logo-compact.png`, `logo-icon.png`).
- **CONTENT — Contenidos definitivos e i18n (`5.4`+):** Pendientes los textos institucionales definitivos, URLs oficiales de redes sociales, aviso legal, política de privacidad y el sistema de internacionalización `ca`/`es` (planificado en la tarea `5.4`).
