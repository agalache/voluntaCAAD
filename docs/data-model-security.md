# Auditoría, integridad referencial, permisos y seguridad de datos

Este documento consolida el diccionario de datos de `audit_logs`, la matriz de roles y permisos, las reglas de autenticación y autorización, la integridad referencial de las **16 tablas del MVP**, las operaciones atómicas, la protección de datos personales, la seguridad de Google Drive y las decisiones pendientes clasificadas por impacto.

> **Nota:** Documento de diseño técnico y funcional. No supone la creación de tablas, migraciones SQL, endpoints ni interfaces, y distingue explícitamente entre **requisitos aprobados** y **propuestas técnicas** o **cuestiones pendientes**.

---

## 1. Tabla `audit_logs`

### Finalidad
Registrar las modificaciones relevantes realizadas por los usuarios o por procesos automáticos de **VoluntaCAAD**. Se implementará técnicamente desde el MVP, aunque la pantalla de consulta y exportación queda reservada para un futuro evolutivo.

### Campos

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Sí | UUID v4 | — | Identificador único del registro de auditoría (PK). |
| `user_id` | `TEXT` | No | UUID (`FK -> users.id`) o `NULL` | `NULL` | Usuario responsable (`NULL` para procesos automáticos). |
| `action` | `TEXT` | Sí | Código de acción controlada (ej. `member.created`) | — | Acción ejecutada. |
| `entity_type` | `TEXT` | Sí | Nombre de entidad (ej. `members`, `dogs`) | — | Tipo de entidad afectada (referencia polimórfica). |
| `entity_id` | `TEXT` | Sí | Identificador (`UUID` o `year` en texto) | — | Identificador de la entidad afectada (referencia polimórfica). |
| `previous_values` | `TEXT` | No | Objeto JSON serializado o `NULL` | `NULL` | Valores previos relevantes (selección explícita). |
| `new_values` | `TEXT` | No | Objeto JSON serializado o `NULL` | `NULL` | Nuevos valores relevantes (selección explícita). |
| `description` | `TEXT` | No | Texto breve o `NULL` | `NULL` | Resumen legible de la operación. |
| `created_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Instante exacto del evento en UTC. |

### Claves, restricciones e índices recomendados
- **Clave primaria:** `PRIMARY KEY (id)`
- **Clave foránea:** `FOREIGN KEY (user_id) REFERENCES users(id)` (sin `ON DELETE CASCADE`).
- **Validaciones (`CHECK`):** `action`, `entity_type`, `entity_id` y `created_at` no vacíos; `previous_values IS NULL OR json_valid(previous_values) = 1`; `new_values IS NULL OR json_valid(new_values) = 1`. *(No incorpora `updated_at` al no ser editable desde la operativa habitual).*
- **Referencia polimórfica:** `entity_type` y `entity_id` forman una referencia polimórfica hacia múltiples tablas, por lo que **no pueden utilizar una clave foránea convencional** en SQLite; su integridad se garantiza mediante la lógica del backend.
- **Índices recomendados:**
  - `INDEX idx_audit_logs_entity ON audit_logs(entity_type, entity_id, created_at DESC)`
  - `INDEX idx_audit_logs_user ON audit_logs(user_id, created_at DESC)`
  - `INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC)`
  - `INDEX idx_audit_logs_action_created ON audit_logs(action, created_at DESC)`

### Acciones auditables por ámbito

- **Usuarios (`users`):** creación, vinculación de identidad Google (`google_sub`), cambio de rol, bloqueo, desbloqueo, desactivación, reactivación y cambio controlado de cuenta Google.
- **Socios (`members`):** alta, baja, reactivación y modificaciones relevantes de datos.
- **Cuotas y pagos (`membership_fees`, `membership_payments`):** configuración de cuota anual, modificación del importe anual, registro de pago, confirmación y anulación.
- **Actividades (`member_activities`):** asignación, validación de formación, validación de acompañamiento, habilitación, suspensión, reactivación, baja y cambio de nivel de experiencia.
- **Licencias GPP (`gpp_licenses`):** registro, validación, revocación y modificación de datos relevantes.
- **Perros (`dogs`, `dog_references`, `dog_stays`, `dog_status_history`):** alta, modificación de ficha, cambio de referencia, cambio de estado, entrada y salida del centro, archivo, cambio de clasificación GPP, cambio de dificultad y cambio de autorización para pasear.
- **Salud (`dog_pathologies`, `dog_restrictions`):** alta, modificación y resolución de patología; alta, modificación y desactivación de restricción.
- **Jaulas (`kennels`, `dog_kennel_assignments`):** creación, modificación, desactivación y cambio de asignación.
- **Difusión (`dogs`):** modificación de `last_post_at`, `last_reel_at`, `media_status`, `promotion_priority`, `profile_image_reference` o `drive_folder_url`.
- **Fase 2 (futuro):** generación automática del calendario, publicación, asignaciones, cambios, cancelaciones, confirmaciones y correcciones de paseos.
- **Fase 3 (futuro):** envío de informes, aprobación/rechazo de informes y selección/aprobación de material multimedia.

### Reglas de auditoría
- Los registros son **inmutables** desde la aplicación (sin edición ni eliminación ordinaria; esta inmutabilidad operativa dependerá de la futura capa de acceso a datos y sus permisos, sin triggers que impidan borrado legal autorizado).
- Se aplicará una **selección explícita de campos auditables** (nunca volcar indiscriminadamente toda la entidad).
- **Prohibido almacenar en `audit_logs`:** contraseñas, tokens, cookies de sesión, secretos, documentos bancarios completos ni copias completas de DNI u otros documentos personales.
- `audit_logs` **no sustituye** al histórico funcional (`dog_status_history`, `dog_stays`, `dog_references`, `membership_payments`, etc.).
- La política de conservación, anonimización y eliminación autorizada de `audit_logs` permanece **pendiente**.

### Ejemplo con datos ficticios

```json
{
  "id": "90000000-0000-4000-8000-000000000001",
  "user_id": "c1b2c3d4-e5f6-4789-a012-000000000099",
  "action": "dog.walking_difficulty_updated",
  "entity_type": "dogs",
  "entity_id": "10000000-0000-4000-8000-000000000001",
  "previous_values": "{\"walking_difficulty\":\"unknown\"}",
  "new_values": "{\"walking_difficulty\":\"easy\"}",
  "description": "Asignada dificultad inicial tras valoración",
  "created_at": "2026-01-20T11:30:00Z"
}
```

---

## 2. Roles y control de acceso

Existirán **exclusivamente dos roles autenticados**:
- `manager` (**Gestor**)
- `member` (**Socio**)

No se crearán roles adicionales para paseadores, visitantes de gatos, ferias o redes sociales; dichos permisos adicionales son **acumulativos** y dependen de las actividades habilitadas (`member_activities.status = 'enabled'`).

### Reglas de acceso efectivo
- Todo usuario debe estar asociado a un socio (`members`).
- Para obtener acceso efectivo, el backend verificará: identidad Google autenticada, cuenta autorizada en `users`, estado válido en `users`, estado válido en `members`, cuota vigente (o periodo de renovación hasta el 31 de enero para socios existentes) y permisos específicos para la operación.
- Un `Gestor` puede administrar actividades sin estar habilitado en ellas, pero para participar personalmente debe cumplir los mismos requisitos de formación, acompañamiento, experiencia y licencia GPP que cualquier otro voluntario.

---

## 3. Matriz consolidada de permisos

| Capacidad / Recurso | `Socio` | `DOG_WALKING` | `CAT_VISITS` | `EVENTS` | `SOCIAL_MEDIA` | `Gestor` | Fase |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Consultar su ficha, nº socio, cuotas, actividades, experiencia y licencias GPP | Sí | Sí | Sí | Sí | Sí | Sí | MVP |
| Editar su `phone`, `postal_code`, `city`, `preferred_language` y `senior_mode` | Sí | Sí | Sí | Sí | Sí | Sí | MVP |
| Consultar fichas de otros socios o `internal_notes` | No | No | No | No | No | Sí | MVP |
| Modificar rol, nº socio, confirmar sus pagos o habilitar sus actividades | No | No | No | No | No | No* | MVP |
| Consultar perros **actualmente presentes** (datos, salud, jaula, difusión) | Sí | Sí | Sí | Sí | Sí | Sí | MVP |
| Consultar perros **históricos** | No | No | No | No | No | Sí | MVP |
| Editar `last_post_at`, `last_reel_at` y `media_status` (perros presentes) | No | No | No | No | Sí | Sí | MVP |
| Crear/modificar perros, estados, estancias, referencias, salud, jaulas y archivo | No | No | No | No | No | Sí | MVP |
| Gestionar usuarios, socios, cuotas, pagos, actividades, experiencia y GPP | No | No | No | No | No | Sí | MVP |
| Inscribirse a turnos de paseo, ver asignaciones y confirmar sus paseos | No | Sí | No | No | No | Administra | Fase 2 |
| Inscribirse a visitas de gatos, ver asignaciones y confirmar visitas | No | No | Sí | No | No | Administra | Fase 2 |
| Enviar informes de paseo y adjuntar fotos/vídeos | No | Sí | No | No | No | Revisa/Aprueba | Fase 3 |
| Aprobar informes, multimedia e incorporarlos a la ficha del perro | No | No | No | No | No | Sí | Fase 3 |
| Consultar `audit_logs` en interfaz | No | No | No | No | No | Sí | Evolutivo |

*\*Un `Gestor` gestiona socios/pagos/actividades, pero se mantienen las restricciones de negocio: nunca puede reutilizar números de socio, eliminar perros definitivamente desde operativa habitual, editar/eliminar `audit_logs` ni bloquear/desactivar/degradar al último `manager` activo.*

*(Nota: `DOG_WALKING` está además acotado por licencia GPP vigente + autorizada para CAAD cuando el perro sea GPP, y por compatibilidad entre `experience_level` y `walking_difficulty`).*

---

## 4. Autenticación y autorización

- **Mecanismo:** Google OAuth 2.0 / OpenID Connect (sin contraseñas ni registro libre).
- **Verificación en backend:** validar token/identidad Google en backend, comprobar que Google ha verificado el correo (`email_verified`), verificar que el correo está preautorizado en `users` y vincular `google_sub` en el primer acceso sin permitir sustitución automática posterior.
- **Autorización por recurso:** el backend valida cada petición; nunca confiar en roles o permisos enviados por el frontend, impedir acceso a otros socios por manipulación de IDs (IDOR), bloquear acceso directo de `Socio` a perros históricos, filtrar campos editables según permiso y ocultar `internal_notes` en respuestas a socios.
- **Diferenciación conceptual:**
  1. **Identidad autenticada:** sesión verificada ante Google (`google_sub`).
  2. **Cuenta autorizada:** registro existente y válido en `users`.
  3. **Socio activo:** registro asociado en `members` con `status = 'active'`.
  4. **Cuota vigente:** pago confirmado para el año actual o periodo de renovación aplicable.
  5. **Rol:** `manager` o `member`.
  6. **Actividades habilitadas:** filas en `member_activities` con `status = 'enabled'`.
  7. **Permiso efectivo sobre un recurso:** evaluación conjunta en backend de los 6 puntos anteriores frente al recurso y acción solicitados.

*(Los detalles técnicos de sesiones, cookies y configuración definitiva de OAuth se concretarán antes de implementar la autenticación).*

---

## 5. Integridad referencial (16 tablas del MVP)

### Garantizables directamente en SQLite / D1
- **`PRIMARY KEY`** en las 16 tablas.
- **`FOREIGN KEY`** explícitas sin `ON DELETE CASCADE` destructivo.
- **`UNIQUE`:** `members(membership_number)`, `users(member_id)`, `users(email)`, `users(google_sub)`, `volunteer_activities(code)`, `member_activities(member_id, activity_id)`, `dog_references(reference)`, `kennels(code)`.
- **`CHECK`:** dominios cerrados de estados, roles, idiomas, booleanos (`0`/`1`), importes en céntimos `>= 0` y `total_amount_cents = fee_amount_cents + donation_amount_cents`, coherencia básica de fechas (`exit_date >= entry_date`, `valid_until >= valid_from`, `expires_at >= issued_at`).
- **Índices únicos parciales:**
  - `dog_references(dog_id) WHERE is_current = 1` (máximo una referencia actual).
  - `dog_stays(dog_id) WHERE is_open = 1` (máximo una estancia abierta).
  - `dog_kennel_assignments(dog_id) WHERE ended_at IS NULL` (máximo una jaula activa).

### Validaciones en lógica de backend y propuestas pendientes
- Integridad polimórfica de `audit_logs(entity_type, entity_id)`.
- No solapamiento temporal de estancias (`dog_stays`) ni asignaciones de jaula (`dog_kennel_assignments`) con fechas conocidas.
- Coherencia entre `dogs.status` y presencia física (`dog_stays.is_open`), no deducir GPP de la raza ni compatibilidad de valores `unknown`, y no confundir `status` con `walking_status`.
- *(Propuesta pendiente de confirmar)*: restricción de `audit_logs` con `json_valid`.

---

## 6. Operaciones atómicas y concurrencia

Deben ejecutarse de forma íntegra (todo o nada):

- **MVP:** alta de socio con asignación secuencial de `membership_number`; protección del último `manager` activo antes de bloquear/desactivar/degradar; vinculación inicial de `google_sub`; confirmación o anulación de pagos; validación de requisitos y habilitación de `member_activities`; alta de perro con referencia inicial en `dog_references` y cambio de referencia actual; apertura/cierre de estancia en `dog_stays` + actualización de `dogs.status`; cambio de `dogs.status` + inserción en `dog_status_history`; cambio de jaula (cierre + nueva asignación); cierre de jaula al salir del centro; y registro en `audit_logs` asociado a modificaciones relevantes.
- **Fases futuras:** generación y publicación de calendario, asignación de paseos, confirmación de paseos y aprobación de informes/multimedia.

> **Advertencia técnica sobre Cloudflare D1:** no asumir que D1 soporta transacciones interactivas tradicionales (`BEGIN ... COMMIT` con múltiples idas y venidas desde aplicación). Antes de implementar cada operación, deberá verificarse la concurrencia frente a las capacidades reales de D1 (como `db.batch()` y actualizaciones condicionales).

---

## 7. Protección de datos personales

### Principios aplicados
- Minimización de datos, acceso según necesidad y separación entre información interna (`internal_notes`) y visible para socios.
- Protección de documentos personales, justificantes bancarios y licencias GPP.
- Prohibición de incluir datos personales reales, secretos o credenciales en datos de prueba, logs técnicos o GitHub.
- Separación estricta de entornos `DEV`, `PRE` y `PRO`.

### Pendientes legales y organizativos
- Política de conservación, anonimización y retención de `audit_logs`.
- Tratamiento de solicitudes de acceso, rectificación y supresión, y procedimiento de bajas definitivas.
- Estrategia de copias de seguridad y restauración, y permisos definitivos en Drive.

> **Nota:** La aplicación de estas medidas técnicas **no implica por sí sola el cumplimiento íntegro del RGPD**; la validación legal y organizativa se realizará antes del paso a producción.

---

## 8. Google Drive y multimedia

- **Google Drive** es el repositorio multimedia; D1 almacena únicamente referencias y metadatos, nunca binarios.
- Tener acceso a VoluntaCAAD **no concede automáticamente acceso a Drive**.
- Prohibido usar enlaces públicos para documentos personales, mezclar documentos de socios (`gpp_licenses`, justificantes) con galerías de perros, guardar tokens en `audit_logs` o incrustar credenciales en código.
- La integración automatizada pertenece a la **Fase 3**; no se aprovisionan recursos externos todavía.
- **Pendientes técnicos en Drive:** organización de carpetas, titularidad, gestión y revocación de permisos, visualización de fotografía principal e identidad utilizada para futuras integraciones.

---

## 9. Bajas y conservación del histórico

| Entidad | Mecanismo habitual (sin borrado físico) |
| :--- | :--- |
| `users` | Bloqueo (`blocked`) o desactivación (`disabled`). |
| `members` | Baja lógica (`inactive` + `left_at`) con posible reactivación conservando `membership_number`. |
| `member_activities` | Suspensión (`suspended`) o baja (`ended`), reactivable reutilizando el registro. |
| `gpp_licenses` | Revocación (`revoked`) o caducidad calculada por `expires_at`. |
| `membership_payments` | Anulación (`cancelled`) conservando histórico. |
| `dogs` | Archivo mediante estados de salida (`adopted`, `reclaimed`, `deceased`, `inactive`, etc.) + cierre de estancia. |
| `dog_pathologies` | Resolución (`resolved`). |
| `dog_restrictions` | Desactivación (`inactive`). |
| `kennels` | Desactivación (`is_active = 0`). |
| `dog_kennel_assignments` | Cierre (`ended_at`). |
| `dog_stays` | Cierre (`is_open = 0` + `exit_date`). |
| `audit_logs` | Inmutabilidad desde la interfaz habitual. |

> **Importante:** La baja lógica no equivale a conservación indefinida de datos personales; la retención efectiva quedará supeditada a la política de protección de datos aplicable.

---

## 10. Entornos y seguridad técnica

- **`DEV`:** local con datos ficticios; **`PRE`:** validación independiente; **`PRO`:** producción independiente.
- Prohibido reutilizar credenciales de producción en desarrollo o usar datos reales en pruebas sin un procedimiento autorizado.
- Se mantiene documentado el riesgo `SEC-001` en [technical-debt.md](technical-debt.md) (sin resolver mediante actualizaciones forzadas en esta fase).

---

## 11. Decisiones pendientes clasificadas por impacto

### A. Bloquean migraciones iniciales del esquema MVP
- Ninguna pendiente (`DEC-004` a `DEC-011` aprobadas).

### B. Bloquean funcionalidades posteriores (sin bloquear el esquema base)
- Numeración histórica existente de socios e importación/limpieza de los Google Sheets originales.
- Tratamiento de pagos parciales, múltiples pagos anuales, duplicados y recálculo de cuotas confirmadas.
- Transiciones exactas de reactivación en `member_activities` y comportamiento de `dog_restrictions` al vencer `valid_until`.
- Límites exactos de edad en `dogs`.
- Configuración técnica de sesiones, cookies y Google OAuth, y esquema de carpetas/permisos/identidad en Google Drive.

### C. Bloquean el paso a producción (`PRO`)
- Política de conservación, anonimización, supresión, retención de `audit_logs` y validación legal RGPD.
- Copias de seguridad y restauración.
- Revisión/resolución de `SEC-001`, aprovisionamiento remoto de `PRE`/`PRO` en Cloudflare y enrutamiento `/api/*`.
