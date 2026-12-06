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
- **Comprobación realizada (`03/12/2026` y revalidada en auditoría `06/12/2026`):** `npm audit` mantiene únicamente esta cadena (`3` entradas `high` en `ws` → `miniflare` → `wrangler`, `0` vulnerabilidades en frontend ni en dependencias de producción). No se ha ejecutado `npm audit fix --force` ni actualizaciones automáticas de dependencias durante la Fase `5.5` (`npm audit` informa ahora de actualización no forzada disponible para evaluar de forma controlada en una tarea específica de mantenimiento).
- **Acción requerida:** Revisar y resolver esta incidencia antes del primer despliegue, actualizando `wrangler`/`miniflare` con `ws >= 8.23.0` y validando regresiones de D1/Workers.

---

## Deuda técnica y elementos pendientes de fases posteriores

- **DEPLOY — Fallback SPA en Cloudflare (`PRE`/`PRO`):** Pendiente de configurar y verificar en infraestructura remota (`not_found_handling: "single-page-application"` en `wrangler.jsonc` o equivalente en Cloudflare Pages) antes del primer despliegue público.
- **ACCESSIBILITY — Zoom integral `200%` y `prefers-reduced-motion: reduce`:** Pendiente de verificación manual en navegador estándar (no disponible en el sandbox automatizado) sobre la Home completa (`5.5`), cabecera persistente adaptativa (`HEADER-001`), menú móvil, footer (`FOOT-010`) y `NotFoundPage`, además de una auditoría integral futura antes de declarar conformidad WCAG 2.2 AA completa.
- **ASSETS — Fotografías definitivas del Hero y conversión opcional del logotipo:** Revisión final antes del despliegue de las versiones retocadas de fotografías autorizadas por los voluntarios (mantenidas fuera de Git en `local-data/` y `frontend/src/assets/images/home/*.webp` durante `DEV`), y optimización diferida PNG → WebP para `logo-full.png`, `logo-compact.png` y `logo-icon.png`.
- **CONTENT — Páginas públicas restantes (`5.6`–`5.9`) y textos legales/contacto:** Cerrados el sistema de internacionalización `ca`/`es` (`5.4`) y la página de inicio `/` (`5.5`); quedan pendientes los contenidos definitivos de `/voluntariat` (`5.6`), `/socis` (`5.7`), `/acollides`, `/adopcions` y `/documents` (`5.8`), `/contacte` y `/login` (`5.9`), así como datos de contacto oficiales, redes sociales (`socialLinks`) y enlaces legales (`legalLinks`) del footer.
