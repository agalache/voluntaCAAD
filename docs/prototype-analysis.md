# Análisis del Prototipo HTML (`local-data/prototype/Prototype.html`)

> **Estado:** Decisiones consolidadas como **APROBADAS** (`DEC-FE-001` a `DEC-FE-006`, Tarea `5.2.1`). El prototipo HTML (`local-data/prototype/Prototype.html`) es exclusivamente una referencia funcional y visual; **no** se copiará su HTML ni su CSS al frontend definitivo.

## 1. Resumen técnico del prototipo

- **Naturaleza:** Archivo HTML autónomo (`~385 KB`, `1.845` líneas), sin dependencias externas en `<head>` ni frameworks de UI.
- **CSS acumulado:** `12` bloques `<style>` (`~965` reglas, `668` selectores únicos, hasta `7` sobrescrituras sobre un mismo selector como `.animalart`, `.animalbody`, `.v23-cell.work`), **`451` declaraciones `!important`**, `19` `@media` queries (enfoque *desktop-first* con `max-width` y parches posteriores), y paleta rosa corporativa (`#D00070`, `#FFF0F7`).
- **JavaScript:** `1` bloque `<script>` (`~307 KB`, `90` funciones nominales), renderizado imperativo mediante concatenación de HTML e inserción directa con `.innerHTML` (`3` puntos de montaje), persistencia local con `localStorage` y selector simulado de rol (`publico`, `voluntario`, `gestor`).
- **Internacionalización:** Solo castellano; **`0`** atributos `data-i18n` ni soporte bilingüe (`ca`/`es`).
- **Privacidad:** Contiene datos embebidos de demostración y referencias reales (catálogo de perros, enlaces a `mancomunitat.cat`, datos de muestra en `adminSeedVols`). Ningún dato real del prototipo se trasladará al repositorio.

---

## 2. Inventario completo de pantallas y correspondencia por fases

### A. Área pública (Fase 5)

| Pantalla | Render en prototipo | Ruta propuesta | Componentes clave | Adaptaciones necesarias |
|---|---|---|---|---|
| **Inicio** | `publicContent()` (`case 'inicio'`) | `/` | `HeroSection`, `ActivityCard` (6 tarjetas), `CallToAction` | Sustituir rosa por nueva identidad; eliminar selector simulado de roles; traducir `ca`/`es`. |
| **Voluntariado** | `publicContent()` (`case 'voluntariado'`) | `/voluntariat` | `SectionHeading`, `Steps` (3 pasos), `Accordion` (FAQ), `CallToAction` | Actualizar con requisitos reales (socio obligatorio, 4 actividades independientes, licencia GPP). |
| **Acogidas** | `publicContent()` (`case 'acogidas'`) | `/acollides` | `SectionHeading`, `Card` (3 tarjetas), `CallToAction` | Mantener enlace externo oficial y formulario actual sin activar nuevos envíos. |
| **Socios y ayudas** | `publicContent()` (`case 'socios'`) | `/socis` | `SectionHeading`, `Card`, `CallToAction` (Teaming/Contribee/Web) | Incorporar cuotas oficiales (`15 €` en `2026`, `20 €` desde `2027`), donación y transferencia. |
| **Adopciones** | `publicContent()` (`case 'adopta'`) | `/adopcions` | `SectionHeading`, `Steps` (3 pasos), `CallToAction` | Mantener derivación al proceso oficial del CAAD. |
| **Documentos** | `publicContent()` (`case 'documentos'`) | `/documents` | `SectionHeading`, `Card` / lista documental, `Badge` | Mantener estado `"Pendiente de publicación"` hasta recibir PDFs oficiales de la junta. |
| **Contacto** | `publicContent()` (`case 'contacte'` / `'contacto'`) | `/contacte` | `SectionHeading`, `FormField`, `Button`, `Card` | Mantener formulario `mailto:` temporal; confirmar correo, dirección y punto de recogida. |
| **Acceso (nueva)** | *(No existe en prototipo; sustituye `#public-role-switch`)* | `/login` | `Logo`, `Card`, `Button` ("Continuar con Google") | Nueva pantalla de acceso único mediante Google OAuth (integración real en Fase 6). |

### B. Área privada del socio/voluntario (Fases 6–10 y posteriores)
- **Mi perfil (`profile()`):** datos personales, cuotas, actividades y licencias GPP -> **Fases 6–10**.
- **Perros y detalle (`dogsList()`, `dogDetail()`):** consulta de fichas, compatibilidades, patologías y restricciones -> **Fases 6–10**.
- **Calendarios, disponibilidad, semana, informe de paseo, avisos (`calendars()`, `avail()`, `calView()`, `reportPage()`, `notices()`):** inscripciones semanales, turnos, paseos e informes -> **Fases posteriores (Calendario / Informes)**.

### C. Área privada del gestor (Fases 6–10 y posteriores)
- **Gestión de voluntarios (`adminVols()`):** socios, cuotas, actividades, experiencia y licencias GPP -> **Fases 6–10**.
- **Gestión de perros (`adminDogs()`):** altas, edición, estancias, referencias, salud y jaulas -> **Fases 6–10**.
- **Calendarios, solicitudes e incidencias (`adminCalendar()`, `adminRequests()`, `adminIncidents()`):** borrador automático, publicación y moderación -> **Fases posteriores**.

### D. Pantallas y ventanas auxiliares
- **Modales (`renderModal()`, `adminModal()`, `v26Modal()`, `v32ReviewModal()`):** confirmación de turnos, reservas y revisión de informes -> migrar a componente accesible `<Modal>` en las fases correspondientes.
- **Estado de error de arranque (`showBootProblem()`):** migrar a `<ErrorState>` reutilizable.

---

## 3. Enlaces externos identificados en el área pública y textos a confirmar

- **Enlaces externos y canales (`DEC-FE-006` — centralizar en configuración; pendientes de validación):** web actual (`voluntacaadpenedes.wordpress.com`), `teaming.net/voluntaris-voluntacaad`, `contribee.com/voluntacaad`, `mailto:voluntacaad.penedes@gmail.com`.
- **Elementos pendientes de validación oficial por la asociación (`DEC-FE-006`):**
  1. Formularios externos.
  2. Datos bancarios.
  3. Correo de contacto.
  4. Redes sociales.
  5. Punto de recogida de donaciones.
  6. Horarios.
  7. Documentos oficiales (`/documents`).
  8. Aviso legal.
  9. Política de privacidad.
  10. Fotografías autorizadas.

*(Se permite avanzar en `DEV` con contenidos provisionales claramente identificados, sin publicar en producción contenidos sin validar y sin inventar información institucional.)*

---

## 4. Diferencias principales con la especificación funcional

1. **Idioma:** el prototipo solo está en castellano; el proyecto exige **catalán (`ca`) como idioma predeterminado** y castellano (`es`) como alternativo.
2. **Acceso:** el prototipo usa un `<select>` simulado de roles y `localStorage`; la especificación exige **Google como único proveedor de acceso** (`google_sub`) sin accesos privados simulados.
3. **Cuotas y actividades:** el prototipo indica que la cuota está sin confirmar; la especificación fija **`15 €` en `2026`** y **`20 €` desde `2027`**, donación adicional, transferencia bancaria, socio obligatorio para todo voluntario, socios colaboradores sin actividades y requisitos independientes para las `4` actividades (`DOG_WALKING`, `CAT_VISITS`, `EVENTS`, `SOCIAL_MEDIA`).
4. **Identidad visual y CSS:** el prototipo usa rosa (`#D00070`) y `451` `!important` *desktop-first*; la aplicación definitiva usará la nueva paleta cálida derivada de `Logo.jpg` y CSS escrito desde cero (*mobile-first*, sin `!important`).
