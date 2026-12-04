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
