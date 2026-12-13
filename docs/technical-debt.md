# Deuda técnica y registro de incidencias de seguridad

Este documento registra la deuda técnica y las incidencias de seguridad pendientes de seguimiento en **VoluntaCAAD**.

## Incidencias de seguridad

### SEC-001 — Vulnerabilidad en dependencia transitiva `ws` (`GHSA-37g9-w4hg-h9qr` / `CVE-2026-140009`)

- **Fecha de detección:** `03/12/2026`
- **Fecha de resolución:** `13/12/2026` (Fase `5.10.4.B`)
- **Estado:** Resuelta (`0` vulnerabilidades en `npm audit`)
- **Severidad original:** Alta
- **Dependencia afectada:** `ws` (versiones `8.0.0` – `8.22.2`)
- **Cadena de dependencias:** `wrangler` → `miniflare` → `ws`
- **Identificadores:**
  - GitHub Advisory: `GHSA-37g9-w4hg-h9qr`
  - CVE: `CVE-2026-140009`
- **Descripción:** Posible denegación de servicio (DoS) por agotamiento de memoria mediante respuestas `pong` automáticas no acotadas en `ws`.
- **Solución aplicada:** Actualización oficial mínima de `wrangler` en `backend/package.json` (`^4.170.0` → `^4.171.0`, sin `overrides` ni `npm audit fix --force`), pasando de `wrangler@4.170.0` / `miniflare@5.20261129.0-beta` / `ws@8.21.0` a `wrangler@4.171.0` / `miniflare@5.20261201.0-beta` / `ws@8.23.1` (`workerd@1.20261201.1` y `@cloudflare/workers-utils@0.61.0`), compatible con Node.js 24 (`>=22.12.0`).
- **Validación realizada (`13/12/2026`):** `npm audit` (`0` vulnerabilidades en las `348` dependencias), `npm run typecheck:backend` (`0` errores), `npm test` (`134/134` pruebas superadas en `29` suites) y arranque local del Worker (`wrangler dev`) respondiendo `200` en `GET /api/health` y `GET /api/health/db` contra la base D1 local existente.

---

## Deuda técnica y elementos pendientes de fases posteriores

- **Validación base vigente (`13/12/2026`, Fase `5.10.4`):** `134` tests superados (`29` suites), `0` errores de `typecheck`/`lint`/`lint:css`, builds `PRE` y `PRO` correctos y `0` vulnerabilidades en `npm audit`.
- **DEPLOY — Verificación post-despliegue en Cloudflare Pages (`PRE`/`PRO`):** Fallback SPA nativo, `frontend/public/_headers` y `frontend/public/robots.txt` preparados en local. Pendiente tras el despliegue: configurar **Cloudflare Access** en `PRE` y `PRO` (dominio principal y `*.pages.dev`), mantener desactivados Web Analytics automático y Rocket Loader, y verificar cabeceras HTTP reales, CSP y caché en el borde.
- **ACCESSIBILITY — `prefers-reduced-motion: reduce` y auditoría integral:** Zoom al `200%`, navegación por teclado, Teaming y Contribee validados manualmente; pendiente verificación en navegador estándar de `prefers-reduced-motion: reduce` y auditoría WCAG 2.2 AA completa.
- **ASSETS — Optimización opcional de logotipos:** Las `10` fotografías (`25` WebP) están autorizadas, limpias de metadatos y habilitadas en `DEV`, `PRE` y `PRO`; queda diferida la conversión opcional PNG → WebP de `logo-full.png`, `logo-compact.png` y `logo-icon.png`.
- **PENDIENTE JUNTA — Contenidos y apertura pública:** Implementadas las `8` páginas públicas (`403` claves CA/ES); quedan pendientes de confirmación por la junta los textos legales (`Aviso legal` / `Política de privacidad` y `legalLinks` del footer), las URLs oficiales de los `4` documentos de `/documents`, la fecha de próxima formación en `/voluntariat`, la URL de alta de socios en `/socis`, los requisitos del formulario de contacto (aplazado) y la retirada de `noindex`/`robots.txt` al abrir `PRO` al público.
