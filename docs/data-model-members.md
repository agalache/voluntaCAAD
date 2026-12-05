# Diccionario de datos: socios, usuarios, cuotas y actividades

Este documento define el diccionario de datos conceptual y técnico de las **7 entidades** del MVP de **VoluntaCAAD** relacionadas con socios, identidad digital, cuotas, pagos, actividades de voluntariado y licencias GPP.

> **Nota:** Este documento describe el diseño objetivo del modelo de datos en Cloudflare D1 (SQLite). No supone la creación de tablas ni migraciones SQL en esta fase, y deja abiertas explícitamente las decisiones funcionales pendientes.

---

## Convenciones técnicas generales

- **Nombres de tablas:** inglés, plural y `snake_case`.
- **Nombres de campos:** inglés y `snake_case`.
- **Identificadores (`id`):** UUID v4 almacenados como `TEXT`.
- **Booleanos:** `INTEGER` con valores `0` (falso) y `1` (verdadero) mediante restricción `CHECK`.
- **Importes monetarios:** `INTEGER` expresados en **céntimos de euro** (por ejemplo, `1500` = 15,00 €).
- **Fechas y marcas temporales:** `TEXT` en formato **ISO 8601**; las marcas de fecha y hora (`*_at`) en **UTC** (por ejemplo, `2026-01-15T10:30:00Z`), y las fechas de calendario (`birth_date`, `valid_from`, `valid_until`, `renewal_deadline`, `issued_at`, `expires_at`) en formato `YYYY-MM-DD`.
- **Campos opcionales:** permiten `NULL`.
- **Auditoría básica de registro:** `created_at` y `updated_at` en UTC cuando proceda.
- **Integridad y conservación del histórico:** claves foráneas explícitas; evitar eliminaciones físicas y `ON DELETE CASCADE` en la operativa habitual.
- **Compatibilidad:** SQLite / Cloudflare D1.

---

## 1. Tabla `members`

### Finalidad
Representa a todos los socios de la asociación, independientemente de que sean voluntarios activos o socios colaboradores.

### Campos

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Sí | UUID v4 | — | Identificador único interno del socio (PK). |
| `membership_number` | `INTEGER` | Sí | Entero secuencial positivo (`> 0`) | — | Número de socio permanente (se muestra con 5 dígitos, ej. `00234`). |
| `first_name` | `TEXT` | Sí | Texto no vacío | — | Nombre del socio. |
| `last_name` | `TEXT` | Sí | Texto no vacío | — | Apellidos del socio. |
| `identity_document` | `TEXT` | No | DNI/NIE/Pasaporte o `NULL` | `NULL` | Documento identificativo (obligatorio en altas nuevas desde backend). |
| `birth_date` | `TEXT` | No | Fecha ISO (`YYYY-MM-DD`) o `NULL` | `NULL` | Fecha de nacimiento (obligatoria en altas nuevas desde backend). |
| `phone` | `TEXT` | No | Teléfono de contacto o `NULL` | `NULL` | Teléfono del socio (editable por el socio; obligatorio en altas nuevas). |
| `postal_code` | `TEXT` | No | Código postal o `NULL` | `NULL` | Código postal (editable por el socio; obligatorio en altas nuevas). |
| `city` | `TEXT` | No | Municipio o `NULL` | `NULL` | Municipio de residencia (editable por el socio; obligatorio en altas nuevas). |
| `joined_at` | `TEXT` | No | Fecha ISO (`YYYY-MM-DD`) o `NULL` | `NULL` | Fecha de alta en la asociación (obligatoria en altas nuevas; propuesta inicial fecha actual). |
| `status` | `TEXT` | Sí | `pending`, `active`, `inactive` | `'pending'` | Estado administrativo del socio. |
| `left_at` | `TEXT` | No | Fecha ISO (`YYYY-MM-DD`) o `NULL` | `NULL` | Fecha de baja, si aplica. |
| `leaving_reason` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Motivo de baja, si aplica. |
| `internal_notes` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Notas internas exclusivas para gestores. |
| `created_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de creación del registro. |
| `updated_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de última actualización. |

*(Los campos personales opcionales permiten importar socios históricos con información incompleta sin inventar datos).*

### Claves y restricciones
- **Clave primaria:** `PRIMARY KEY (id)`
- **Unicidad:** `UNIQUE (membership_number)`
- **Validaciones (`CHECK`):**
  - `membership_number > 0`
  - `status IN ('pending', 'active', 'inactive')`

### Índices recomendados
- `UNIQUE INDEX` implícito sobre `membership_number`.
- `INDEX idx_members_status ON members(status)` para filtrar socios activos/pendientes/inactivos.
- `INDEX idx_members_last_name_first_name ON members(last_name, first_name)` para búsquedas en listado.

### Reglas de negocio
- Cada socio tiene un número único, secuencial y permanente, mostrado con 5 dígitos (`00234`).
- Los números de socio **no se reutilizan**.
- Si un socio se reincorpora tras una baja, conserva su ficha y número original (si los datos se conservaron legítimamente); el `Gestor` decide qué actividades deben volver a habilitarse.
- `membership_number` no es editable desde la interfaz habitual.
- `internal_notes` solo son accesibles para `Gestor`.
- El socio puede editar directamente únicamente `phone`, `postal_code` y `city` (además de `preferred_language` y `senior_mode` en `users`). Los demás datos administrativos los gestiona el `Gestor`.
- **Altas nuevas vs. históricos (`DEC-004`):** en nuevas altas el backend exigirá nombre, apellidos, DNI/NIE, fecha de nacimiento, teléfono, código postal, municipio y fecha de alta (propuesta inicial fecha actual, editable por el gestor). La falta de datos históricos no bloqueará el acceso del socio si cumple autenticación, estado y cuota. Los gestores dispondrán del filtro «Datos incompletos» en el listado de socios.

### Ejemplo con datos ficticios

```json
{
  "id": "a1b2c3d4-e5f6-4789-a012-000000000001",
  "membership_number": 234,
  "first_name": "Laura",
  "last_name": "Martí Soler",
  "identity_document": "00000000X",
  "birth_date": "1988-05-14",
  "phone": "600000001",
  "postal_code": "08720",
  "city": "Vilafranca del Penedès",
  "joined_at": "2026-01-10",
  "status": "active",
  "left_at": null,
  "leaving_reason": null,
  "internal_notes": null,
  "created_at": "2026-01-10T09:00:00Z",
  "updated_at": "2026-01-10T09:00:00Z"
}
```

### Decisiones pendientes
- Confirmar si la asociación dispone actualmente de numeración previa de socios y cuál es el último número asignado.
- Revisar antes de producción la necesidad de recoger `identity_document` y `birth_date` desde el punto de vista de minimización de datos y necesidades de la asociación.
- Definir la política de conservación y anonimización de datos tras una baja.

---

## 2. Tabla `users`

### Finalidad
Gestiona la identidad digital, la autenticación mediante Google OAuth 2.0 / OpenID Connect, el rol interno, las preferencias de interfaz y el acceso a VoluntaCAAD.

### Campos

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Sí | UUID v4 | — | Identificador único del usuario (PK). |
| `member_id` | `TEXT` | Sí | UUID (`FK -> members.id`) | — | Socio asociado al usuario. |
| `email` | `TEXT` | Sí | Correo electrónico normalizado | — | Correo de Google autorizado previamente por el gestor. |
| `google_sub` | `TEXT` | No | Identificador `sub` de Google OIDC o `NULL` | `NULL` | Identificador estable de Google tras el primer acceso. |
| `role` | `TEXT` | Sí | `manager`, `member` | `'member'` | Rol interno de autorización. |
| `status` | `TEXT` | Sí | `pending`, `active`, `blocked`, `disabled` | `'pending'` | Estado de la cuenta de usuario. |
| `preferred_language` | `TEXT` | Sí | `ca`, `es` | `'ca'` | Idioma preferido de la interfaz (catalán por defecto). |
| `senior_mode` | `INTEGER` | Sí | `0`, `1` | `0` | Modo de accesibilidad sénior (`1` activo, `0` inactivo). |
| `last_login_at` | `TEXT` | No | Fecha y hora ISO 8601 UTC o `NULL` | `NULL` | Último inicio de sesión verificado. |
| `created_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de creación del registro. |
| `updated_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de última actualización. |

- **Idioma predeterminado (`DEC-005`):** el idioma por defecto es el catalán (`'ca'`). La web pública se muestra inicialmente en catalán, permitiendo cambiar entre castellano y catalán (en usuarios sin sesión puede conservarse en el navegador; en usuarios autenticados se persiste en `users.preferred_language`). Los textos libres conservan su idioma original sin traducción automática en el MVP.

### Claves y restricciones
- **Clave primaria:** `PRIMARY KEY (id)`
- **Claves foráneas:** `FOREIGN KEY (member_id) REFERENCES members(id)`
- **Unicidad:**
  - `UNIQUE (member_id)` (máximo una cuenta por socio)
  - `UNIQUE (email)` con `COLLATE NOCASE` (unicidad sin distinguir mayúsculas/minúsculas; en backend se normalizará con `trim` y minúsculas sin eliminar puntos ni sufijos `+` específicos de Gmail)
  - `UNIQUE (google_sub)` (en SQLite múltiples `NULL` están permitidos en índices `UNIQUE`)
- **Validaciones (`CHECK`):**
  - `role IN ('manager', 'member')`
  - `status IN ('pending', 'active', 'blocked', 'disabled')`
  - `preferred_language IN ('es', 'ca')`
  - `senior_mode IN (0, 1)`

### Índices recomendados
- Índices únicos implícitos sobre `member_id`, `email` y `google_sub`.
- `INDEX idx_users_role_status ON users(role, status)` para validar último gestor activo y listar cuentas.

### Reglas de negocio
- Todo usuario debe estar asociado a un socio (`members`); un socio puede existir sin cuenta en `users`.
- No se almacenan contraseñas ni existe registro libre.
- El `Gestor` autoriza previamente el `email`; en el primer acceso se verifica la identidad Google y se vincula `google_sub`.
- Una vez vinculado `google_sub`, no se permite sustituirlo automáticamente por otra identidad Google; los cambios de cuenta requieren un procedimiento controlado por `Gestor`.
- Un usuario con `status = 'active'` no tendrá acceso si su socio en `members` está `inactive` o si no cumple los requisitos de cuota vigente.
- Solo un `Gestor` puede asignar o retirar el rol `manager`.
- **Protección del último gestor:** no se puede bloquear, desactivar ni retirar el rol del último `manager` activo.
- El impago de cuota suspende el acceso efectivo en backend, pero **no elimina** la cuenta ni sus habilitaciones.

### Ejemplo con datos ficticios

```json
{
  "id": "b1b2c3d4-e5f6-4789-a012-000000000002",
  "member_id": "a1b2c3d4-e5f6-4789-a012-000000000001",
  "email": "laura.marti.ejemplo@example.com",
  "google_sub": "109876543210987654321",
  "role": "member",
  "status": "active",
  "preferred_language": "ca",
  "senior_mode": 0,
  "last_login_at": "2026-01-12T17:45:00Z",
  "created_at": "2026-01-10T09:05:00Z",
  "updated_at": "2026-01-12T17:45:00Z"
}
```

### Decisiones pendientes
- Concretar el procedimiento controlado de aprovisionamiento del primer gestor inicial y de cambio de cuenta de Google vinculada.

---

## 3. Tabla `membership_fees`

### Finalidad
Define el importe mínimo anual de la cuota de socio y las fechas de vigencia y renovación para cada año natural.

### Campos

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `year` | `INTEGER` | Sí | Año natural (ej. `2026`) | — | Año natural de la cuota (PK). |
| `amount_cents` | `INTEGER` | Sí | Entero `>= 0` | — | Importe mínimo anual en céntimos de euro. |
| `valid_from` | `TEXT` | Sí | Fecha ISO (`YYYY-01-01`) | — | Inicio de vigencia (1 de enero). |
| `valid_until` | `TEXT` | Sí | Fecha ISO (`YYYY-12-31`) | — | Fin de vigencia (31 de diciembre). |
| `renewal_deadline` | `TEXT` | Sí | Fecha ISO (`YYYY-01-31`) | — | Límite de renovación para socios existentes (31 de enero inclusive). |
| `created_by` | `TEXT` | No | UUID (`FK -> users.id`) o `NULL` | `NULL` | Gestor que creó el registro (`NULL` permitido **exclusivamente** para la configuración inicial del sistema). |
| `created_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de creación del registro. |
| `updated_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de última actualización. |

### Claves y restricciones
- **Clave primaria:** `PRIMARY KEY (year)`
- **Claves foráneas:** `FOREIGN KEY (created_by) REFERENCES users(id)`
- **Validaciones (`CHECK`):**
  - `year > 0 AND year <= 9999` (sin límite inferior arbitrario para permitir históricos)
  - `amount_cents >= 0`
  - `valid_from <= valid_until`

### Índices recomendados
- Clave primaria sobre `year`.

### Reglas de negocio
- Existe una única cuota por año natural.
- El `Gestor` puede configurar anticipadamente la cuota del año siguiente.
- La cuota representa un importe mínimo; los socios pueden aportar cantidades adicionales.
- Se conserva el histórico de cuotas y cualquier cambio queda auditado.
- Una modificación posterior del importe no debe alterar retroactivamente la interpretación de pagos ya confirmados.
- **Inicialización (`DEC-009`):** `created_by` admite `NULL` exclusivamente para los registros iniciales del sistema (`2026` y `2027`), separados de las migraciones estructurales y sin crear gestores ficticios en producción. Las cuotas creadas posteriormente desde la aplicación requerirán identificar al gestor responsable en el backend.
- **Importes conocidos reales definidos para la asociación** *(no confundir con datos ficticios de prueba)*:
  - **2026:** `1500` céntimos (`15,00 €`)
  - **2027:** `2000` céntimos (`20,00 €`)

### Ejemplo de configuración real conocida (`2026`)

```json
{
  "year": 2026,
  "amount_cents": 1500,
  "valid_from": "2026-01-01",
  "valid_until": "2026-12-31",
  "renewal_deadline": "2026-01-31",
  "created_by": "c1b2c3d4-e5f6-4789-a012-000000000099",
  "created_at": "2026-01-01T00:00:00Z",
  "updated_at": "2026-01-01T00:00:00Z"
}
```

### Decisiones pendientes
- Procedimiento ante modificaciones de la cuota de un año cuando ya existan pagos confirmados para ese mismo año.

---

## 4. Tabla `membership_payments`

### Finalidad
Registra los pagos de cuotas anuales y las aportaciones económicas adicionales (donaciones) realizados por los socios.

### Campos

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Sí | UUID v4 | — | Identificador único del pago (PK). |
| `member_id` | `TEXT` | Sí | UUID (`FK -> members.id`) | — | Socio que realiza el pago. |
| `year` | `INTEGER` | Sí | Año (`FK -> membership_fees.year`) | — | Año natural al que corresponde el pago. |
| `total_amount_cents` | `INTEGER` | Sí | Entero `>= 0` | — | Importe total recibido en céntimos. |
| `fee_amount_cents` | `INTEGER` | Sí | Entero `>= 0` | — | Parte destinada a cubrir la cuota anual. |
| `donation_amount_cents` | `INTEGER` | Sí | Entero `>= 0` | `0` | Aportación adicional voluntaria en céntimos. |
| `paid_at` | `TEXT` | Sí | Fecha ISO (`YYYY-MM-DD`) o UTC | — | Fecha del pago / transferencia. |
| `payment_method` | `TEXT` | Sí | `bank_transfer` | `'bank_transfer'` | Método de pago (únicamente transferencia bancaria). |
| `payment_reference` | `TEXT` | No | Referencia bancaria o `NULL` | `NULL` | Concepto o referencia de la transferencia. |
| `document_reference` | `TEXT` | No | Referencia de justificante o `NULL` | `NULL` | Referencia al justificante (Fase 1.1). |
| `status` | `TEXT` | Sí | `pending`, `confirmed`, `cancelled` | `'pending'` | Estado de validación del pago. |
| `registered_by` | `TEXT` | Sí | UUID (`FK -> users.id`) | — | Gestor que registra el pago. |
| `notes` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Observaciones administrativas. |
| `created_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de creación del registro. |
| `updated_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de última actualización. |

### Claves y restricciones
- **Clave primaria:** `PRIMARY KEY (id)`
- **Claves foráneas:**
  - `FOREIGN KEY (member_id) REFERENCES members(id)`
  - `FOREIGN KEY (year) REFERENCES membership_fees(year)`
  - `FOREIGN KEY (registered_by) REFERENCES users(id)`
- **Validaciones (`CHECK`):**
  - `total_amount_cents >= 0`
  - `fee_amount_cents >= 0`
  - `donation_amount_cents >= 0`
  - `total_amount_cents = fee_amount_cents + donation_amount_cents`
  - `payment_method = 'bank_transfer'`
  - `status IN ('pending', 'confirmed', 'cancelled')`

*(No se impone `UNIQUE (member_id, year)` para no impedir múltiples pagos o anulaciones con histórico).*

### Índices recomendados
- `INDEX idx_membership_payments_member_year_status ON membership_payments(member_id, year, status)` para verificar el cumplimiento de cuota.
- `INDEX idx_membership_payments_year_status ON membership_payments(year, status)` para listados de tesorería.

### Reglas de negocio
- El único método de pago permitido es `bank_transfer` (no se contempla Bizum ni efectivo).
- Solo los `Gestor` pueden registrar, confirmar o anular pagos; el `Socio` puede consultar su histórico propio.
- Solo los pagos con `status = 'confirmed'` cuentan para el cumplimiento de la cuota.
- Un pago erróneo se marca como `cancelled` conservando el registro y auditando el cambio.
- En la Fase 1 la comprobación es manual; en la Fase 1.1 se permitirá aportar justificantes; no habrá integración bancaria en el MVP.

### Ejemplo con datos ficticios
*(Escenario: cuota anual de `20 €` = `2000` céntimos y transferencia de `50 €` = `5000` céntimos → `20 €` de cuota y `30 €` de aportación adicional).*

```json
{
  "id": "d1b2c3d4-e5f6-4789-a012-000000000010",
  "member_id": "a1b2c3d4-e5f6-4789-a012-000000000001",
  "year": 2027,
  "total_amount_cents": 5000,
  "fee_amount_cents": 2000,
  "donation_amount_cents": 3000,
  "paid_at": "2027-01-14",
  "payment_method": "bank_transfer",
  "payment_reference": "TRF-2027-00084",
  "document_reference": null,
  "status": "confirmed",
  "registered_by": "c1b2c3d4-e5f6-4789-a012-000000000099",
  "notes": null,
  "created_at": "2027-01-14T18:20:00Z",
  "updated_at": "2027-01-14T18:20:00Z"
}
```

### Decisiones pendientes
- Tratamiento de pagos inferiores al importe mínimo anual (pagos parciales).
- Tratamiento de varios pagos realizados por un mismo socio en el mismo año.
- Detección y resolución de pagos duplicados.
- Distribución entre `fee_amount_cents` y `donation_amount_cents` cuando ya exista un pago previo confirmado en ese año.
- Procedimiento ante modificaciones de cuotas anuales con pagos ya confirmados.

---

## 5. Tabla `volunteer_activities`

### Finalidad
Catálogo maestro de las actividades de voluntariado de la asociación.

### Campos

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Sí | UUID v4 | — | Identificador único de la actividad (PK). |
| `code` | `TEXT` | Sí | Código estable en mayúsculas | — | Código técnico (`DOG_WALKING`, `CAT_VISITS`, `EVENTS`, `SOCIAL_MEDIA`). |
| `name_es` | `TEXT` | Sí | Texto | — | Nombre en castellano. |
| `name_ca` | `TEXT` | Sí | Texto | — | Nombre en catalán. |
| `description_es` | `TEXT` | Sí | Texto | — | Descripción en castellano. |
| `description_ca` | `TEXT` | Sí | Texto | — | Descripción en catalán. |
| `requires_training` | `INTEGER` | Sí | `0`, `1` | — | Indica si requiere formación inicial (valor explícito obligatorio). |
| `requires_accompaniment` | `INTEGER` | Sí | `0`, `1` | — | Indica si requiere primera salida acompañada (valor explícito obligatorio). |
| `has_calendar` | `INTEGER` | Sí | `0`, `1` | `0` | Indica participación prevista en el futuro calendario (Fase 2). |
| `is_enabled` | `INTEGER` | Sí | `0`, `1` | `1` | Indica si la actividad está activa en el catálogo. |
| `display_order` | `INTEGER` | Sí | Entero `>= 0` | `0` | Orden de presentación en interfaz. |
| `created_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de creación del registro. |
| `updated_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de última actualización. |

### Claves y restricciones
- **Clave primaria:** `PRIMARY KEY (id)`
- **Unicidad:** `UNIQUE (code)`
- **Validaciones (`CHECK`):**
  - `requires_training IN (0, 1)`
  - `requires_accompaniment IN (0, 1)`
  - `has_calendar IN (0, 1)`
  - `is_enabled IN (0, 1)`

### Índices recomendados
- Índice único implícito sobre `code`.
- `INDEX idx_volunteer_activities_enabled_order ON volunteer_activities(is_enabled, display_order)`.

### Catálogo fijo inicial del MVP

| `code` | `name_es` | `name_ca` | `requires_training` | `requires_accompaniment` | `has_calendar` |
| :--- | :--- | :--- | :---: | :---: | :---: |
| `DOG_WALKING` | Paseador de perros | Passejador de gossos | `1` | `1` | `1` |
| `CAT_VISITS` | Visitante de gatos | Visitant de gats | `1` | `0` | `1` |
| `EVENTS` | Participante en ferias | Participant en fires | `0` | `0` | `0` |
| `SOCIAL_MEDIA` | Participante en redes sociales | Participant en xarxes socials | `0` | `0` | `0` |

### Reglas de negocio
- El catálogo es fijo durante el MVP; no habrá interfaz para crear, editar o eliminar actividades.
- Todas las actividades requieren autorización del `Gestor`.
- `has_calendar` indica participación prevista en la Fase 2, no implica que el calendario exista en el MVP.
- La licencia GPP no constituye una actividad independiente en esta tabla.

### Decisiones pendientes
- Ninguna en el MVP (la administración dinámica del catálogo queda reservada para futuros evolutivos).

---

## 6. Tabla `member_activities`

### Finalidad
Relaciona a cada socio con las actividades de voluntariado asignadas y gestiona su estado de habilitación, validaciones y nivel de experiencia.

### Campos

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Sí | UUID v4 | — | Identificador único de la relación (PK). |
| `member_id` | `TEXT` | Sí | UUID (`FK -> members.id`) | — | Socio asignado. |
| `activity_id` | `TEXT` | Sí | UUID (`FK -> volunteer_activities.id`) | — | Actividad del catálogo. |
| `status` | `TEXT` | Sí | `pending_training`, `pending_accompaniment`, `pending_approval`, `enabled`, `suspended`, `ended` | — | Estado de habilitación individual. |
| `assigned_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de asignación inicial. |
| `assigned_by` | `TEXT` | Sí | UUID (`FK -> users.id`) | — | Gestor que asignó la actividad. |
| `training_completed_at` | `TEXT` | No | Fecha y hora ISO 8601 UTC o `NULL` | `NULL` | Fecha de validación de la formación. |
| `training_validated_by` | `TEXT` | No | UUID (`FK -> users.id`) o `NULL` | `NULL` | Gestor que validó la formación. |
| `accompaniment_completed_at` | `TEXT` | No | Fecha y hora ISO 8601 UTC o `NULL` | `NULL` | Fecha de validación del acompañamiento. |
| `accompaniment_validated_by` | `TEXT` | No | UUID (`FK -> users.id`) o `NULL` | `NULL` | Gestor que validó el acompañamiento. |
| `enabled_at` | `TEXT` | No | Fecha y hora ISO 8601 UTC o `NULL` | `NULL` | Fecha de habilitación efectiva. |
| `enabled_by` | `TEXT` | No | UUID (`FK -> users.id`) o `NULL` | `NULL` | Gestor que habilitó la actividad. |
| `suspended_at` | `TEXT` | No | Fecha y hora ISO 8601 UTC o `NULL` | `NULL` | Fecha de suspensión, si aplica. |
| `suspension_reason` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Motivo de suspensión, si aplica. |
| `ended_at` | `TEXT` | No | Fecha y hora ISO 8601 UTC o `NULL` | `NULL` | Fecha de baja en la actividad, si aplica. |
| `experience_level` | `TEXT` | No | `initial`, `intermediate`, `advanced` o `NULL` | `NULL` | Nivel de experiencia (solo aplicable a `DOG_WALKING`). |
| `experience_validated_at` | `TEXT` | No | Fecha y hora ISO 8601 UTC o `NULL` | `NULL` | Fecha de asignación/validación de experiencia. |
| `experience_validated_by` | `TEXT` | No | UUID (`FK -> users.id`) o `NULL` | `NULL` | Gestor que asignó la experiencia. |
| `internal_notes` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Notas internas exclusivas para gestores. |
| `created_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de creación del registro. |
| `updated_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de última actualización. |

### Claves y restricciones
- **Clave primaria:** `PRIMARY KEY (id)`
- **Claves foráneas:**
  - `FOREIGN KEY (member_id) REFERENCES members(id)`
  - `FOREIGN KEY (activity_id) REFERENCES volunteer_activities(id)`
  - `FOREIGN KEY (assigned_by) REFERENCES users(id)`
  - `FOREIGN KEY (training_validated_by) REFERENCES users(id)`
  - `FOREIGN KEY (accompaniment_validated_by) REFERENCES users(id)`
  - `FOREIGN KEY (enabled_by) REFERENCES users(id)`
  - `FOREIGN KEY (experience_validated_by) REFERENCES users(id)`
- **Unicidad:** `UNIQUE (member_id, activity_id)`
- **Validaciones (`CHECK`):**
  - `status IN ('pending_training', 'pending_accompaniment', 'pending_approval', 'enabled', 'suspended', 'ended')`
  - `experience_level IS NULL OR experience_level IN ('initial', 'intermediate', 'advanced')`

### Índices recomendados
- Índice único implícito sobre `(member_id, activity_id)`.
- `INDEX idx_member_activities_activity_status ON member_activities(activity_id, status)` para filtrar voluntarios habilitados por actividad.

### Reglas de negocio
- Cada socio puede tener múltiples actividades con estados independientes; la suspensión de una actividad no afecta al resto.
- La reactivación reutiliza el registro existente (`UNIQUE (member_id, activity_id)`), manteniendo la auditoría histórica en `audit_logs`; el `Gestor` puede exigir repetir formación o acompañamiento.
- Solo los `Gestor` validan formación, acompañamiento, habilitación y nivel de experiencia.
- El impago de cuota no elimina las habilitaciones adquiridas.
- Los permisos adicionales de las actividades son acumulativos (por ejemplo, `SOCIAL_MEDIA` habilitado permite registrar fechas de publicaciones, *reels* y disponibilidad de material multimedia de perros, sin modificar otros campos del perro).
- `experience_level` aplica exclusivamente a `DOG_WALKING`, no se calcula automáticamente por número de paseos ni se deduce de la licencia GPP. Un nivel desconocido (`NULL`) impide asignaciones automáticas que requieran acreditar experiencia.

#### Matriz de compatibilidad (paseadores vs. dificultad del perro)

| Dificultad del perro | `initial` | `intermediate` | `advanced` |
| :--- | :---: | :---: | :---: |
| Muy fácil | Sí | Sí | Sí |
| Fácil | Sí | Sí | Sí |
| Moderado | No | Sí | Sí |
| Difícil | No | No | Sí |
| Sin valorar | No | No | No |

### Ejemplo con datos ficticios

```json
{
  "id": "e1b2c3d4-e5f6-4789-a012-000000000020",
  "member_id": "a1b2c3d4-e5f6-4789-a012-000000000001",
  "activity_id": "f1b2c3d4-e5f6-4789-a012-000000000101",
  "status": "enabled",
  "assigned_at": "2026-01-10T09:15:00Z",
  "assigned_by": "c1b2c3d4-e5f6-4789-a012-000000000099",
  "training_completed_at": "2026-01-18T11:00:00Z",
  "training_validated_by": "c1b2c3d4-e5f6-4789-a012-000000000099",
  "accompaniment_completed_at": "2026-01-25T10:30:00Z",
  "accompaniment_validated_by": "c1b2c3d4-e5f6-4789-a012-000000000099",
  "enabled_at": "2026-01-25T10:35:00Z",
  "enabled_by": "c1b2c3d4-e5f6-4789-a012-000000000099",
  "suspended_at": null,
  "suspension_reason": null,
  "ended_at": null,
  "experience_level": "initial",
  "experience_validated_at": "2026-01-25T10:35:00Z",
  "experience_validated_by": "c1b2c3d4-e5f6-4789-a012-000000000099",
  "internal_notes": null,
  "created_at": "2026-01-10T09:15:00Z",
  "updated_at": "2026-01-25T10:35:00Z"
}
```

### Decisiones pendientes
- Confirmar si las transiciones de estado de `member_activities` permiten volver directamente de `enabled` a `pending_training` o `pending_accompaniment` cuando un gestor exija repetir requisitos.

---

## 7. Tabla `gpp_licenses`

### Finalidad
Gestiona las licencias administrativas para el manejo de perros potencialmente peligrosos (GPP) de los socios y su histórico.

### Campos

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Sí | UUID v4 | — | Identificador único de la licencia (PK). |
| `member_id` | `TEXT` | Sí | UUID (`FK -> members.id`) | — | Socio titular de la licencia. |
| `license_number` | `TEXT` | Sí | Texto no vacío | — | Número o código administrativo de la licencia. |
| `issuing_authority` | `TEXT` | Sí | Texto no vacío | — | Ayuntamiento u organismo emisor. |
| `issued_at` | `TEXT` | Sí | Fecha ISO (`YYYY-MM-DD`) | — | Fecha de emisión. |
| `expires_at` | `TEXT` | Sí | Fecha ISO (`YYYY-MM-DD`) | — | Fecha de caducidad. |
| `caad_authorized` | `INTEGER` | Sí | `0`, `1` | `0` | Indica si la licencia está autorizada específicamente para el CAAD. |
| `document_reference` | `TEXT` | No | Referencia privada o `NULL` | `NULL` | Referencia al documento acreditativo (sin almacenar binarios en D1). |
| `validation_status` | `TEXT` | Sí | `pending`, `valid`, `revoked` | `'pending'` | Estado administrativo de validación. |
| `validated_by` | `TEXT` | No | UUID (`FK -> users.id`) o `NULL` | `NULL` | Gestor que validó o revocó la licencia. |
| `validated_at` | `TEXT` | No | Fecha y hora ISO 8601 UTC o `NULL` | `NULL` | Fecha de validación o revocación. |
| `internal_notes` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Notas internas exclusivas para gestores. |
| `created_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de creación del registro. |
| `updated_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de última actualización. |

### Claves y restricciones
- **Clave primaria:** `PRIMARY KEY (id)`
- **Claves foráneas:**
  - `FOREIGN KEY (member_id) REFERENCES members(id)`
  - `FOREIGN KEY (validated_by) REFERENCES users(id)`
- **Validaciones (`CHECK`):**
  - `caad_authorized IN (0, 1)`
  - `validation_status IN ('pending', 'valid', 'revoked')`
  - `issued_at <= expires_at`

### Índices recomendados
- `INDEX idx_gpp_licenses_member_status_expires ON gpp_licenses(member_id, validation_status, expires_at)` para comprobar vigencia efectiva.

### Reglas de negocio
- Un socio puede tener múltiples licencias históricas (renovaciones sucesivas).
- La ausencia de licencia se representa por la ausencia de registros aplicables, nunca con registros ficticios.
- La **caducidad es un estado efectivo calculado** a partir de `expires_at` respecto a la fecha evaluada (actual o fecha prevista del paseo), evitando estados almacenados obsoletos.
- Solo los `Gestor` pueden registrar, validar o revocar licencias; el `Socio` puede consultar su propia información de licencia.
- Para pasear perros GPP se exige simultáneamente: habilitación activa en `DOG_WALKING`, experiencia compatible con la dificultad del perro y una licencia con `validation_status = 'valid'`, `caad_authorized = 1` y `expires_at` vigente en la fecha del paseo.
- La caducidad impide pasear perros GPP, pero no impide pasear perros NO GPP.
- Los documentos asociados deben mantenerse privados y **no almacenar binarios en D1**.

### Ejemplo con datos ficticios

```json
{
  "id": "g1b2c3d4-e5f6-4789-a012-000000000030",
  "member_id": "a1b2c3d4-e5f6-4789-a012-000000000001",
  "license_number": "GPP-08720-2026-0099",
  "issuing_authority": "Ajuntament de Vilafranca del Penedès",
  "issued_at": "2026-02-01",
  "expires_at": "2031-02-01",
  "caad_authorized": 1,
  "document_reference": null,
  "validation_status": "valid",
  "validated_by": "c1b2c3d4-e5f6-4789-a012-000000000099",
  "validated_at": "2026-02-03T12:00:00Z",
  "internal_notes": null,
  "created_at": "2026-02-03T11:50:00Z",
  "updated_at": "2026-02-03T12:00:00Z"
}
```

### Decisiones pendientes
- Definir dónde y bajo qué esquema de permisos se almacenarán los documentos acreditativos referenciados en `document_reference` (pendiente de la definición de acceso a Google Drive).

---

## 8. Relaciones, integridad referencial y validaciones

### 8.1 Relaciones principales entre entidades

- `members` `1` → `0..1` `users` (`users.member_id`)
- `members` `1` → `0..N` `membership_payments` (`membership_payments.member_id`)
- `members` `1` → `0..N` `member_activities` (`member_activities.member_id`)
- `members` `1` → `0..N` `gpp_licenses` (`gpp_licenses.member_id`)
- `membership_fees` `1` → `0..N` `membership_payments` (`membership_payments.year`)
- `volunteer_activities` `1` → `0..N` `member_activities` (`member_activities.activity_id`)

### 8.2 Claves foráneas de trazabilidad hacia `users` (gestores responsables)

- `membership_fees.created_by` → `users.id`
- `membership_payments.registered_by` → `users.id`
- `member_activities.assigned_by` → `users.id`
- `member_activities.training_validated_by` → `users.id`
- `member_activities.accompaniment_validated_by` → `users.id`
- `member_activities.enabled_by` → `users.id`
- `member_activities.experience_validated_by` → `users.id`
- `gpp_licenses.validated_by` → `users.id`

### 8.3 Clasificación de restricciones y validaciones

#### A. Garantizables directamente en SQLite / D1
- Claves primarias (`PRIMARY KEY`) y claves foráneas explícitas (`FOREIGN KEY` sin `ON DELETE CASCADE`).
- Restricciones de unicidad: `members.membership_number`, `users.member_id`, `users.email`, `users.google_sub`, `volunteer_activities.code`, `member_activities(member_id, activity_id)`.
- Dominios cerrados y formatos numéricos (`CHECK` sobre `status`, `role`, `preferred_language`, booleanos `0`/`1`, importes `>= 0` y `total_amount_cents = fee_amount_cents + donation_amount_cents`).

#### B. Lógica de negocio en el backend
- Control de acceso por rol (`manager` vs. `member`) y permisos acumulativos por actividad (ej. `SOCIAL_MEDIA`).
- Restricción de campos editables por el propio socio frente a campos exclusivos del `Gestor`.
- Bloqueo de sustitución automática de `google_sub` una vez vinculada la identidad Google.
- Coherencia de `experience_level` (solo permitido cuando la actividad asociada es `DOG_WALKING`).
- Cálculo efectivo de acceso a la plataforma combinando `users.status`, `members.status` y cumplimiento de cuota.
- Registro en `audit_logs` ante cambios relevantes.

#### C. Validaciones dependientes de fecha
- **Periodo de renovación anual:** hasta el `31 de enero` inclusive (`renewal_deadline`) los socios existentes mantienen acceso mientras renuevan su cuota; los nuevos socios requieren pago confirmado previo.
- **Vigencia de licencia GPP:** comprobación dinámica de `expires_at` frente a la fecha actual (en consulta) o la fecha prevista del paseo (en el futuro calendario).

#### D. Validaciones que requieren operaciones atómicas (transacciones)
- **Protección del último `Gestor` activo:** verificar que existe más de un `manager` con `status = 'active'` antes de bloquear, desactivar o degradar un rol, dentro de una operación atómica.
- **Asignación secuencial de `membership_number`:** garantizar la asignación única y sin colisiones al dar de alta un nuevo socio.
- **Vinculación inicial de `google_sub`:** comprobar que `google_sub` es `NULL` y asociarlo de forma atómica en el primer inicio de sesión.

#### E. Reglas de negocio todavía pendientes
- Numeración histórica existente de socios y obligatoriedad exacta de campos personales en altas e importaciones.
- Tratamiento de pagos parciales, múltiples pagos anuales, duplicados y recálculo de cuotas confirmadas.
- Política de conservación, anonimización y retención de datos personales y registros de auditoría.
- Almacenamiento y permisos privados de documentos acreditativos (`document_reference`).
