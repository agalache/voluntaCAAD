# Modelo de datos consolidado de VoluntaCAAD

Este documento es el **punto de entrada principal al modelo de datos** de **VoluntaCAAD** sobre Cloudflare D1 (SQLite). Consolida el inventario de las **16 tablas del MVP**, los diagramas entidad-relación, las fuentes de verdad, el plan de migraciones, las entidades de futuras fases, la validación conceptual de casos de uso, el registro de decisiones y los criterios de aceptación de la Fase 4.

> **Documentos detallados de referencia:**
> - [Especificación funcional](functional-specification.md)
> - [Diccionario de datos: socios, usuarios, cuotas y actividades](data-model-members.md)
> - [Diccionario de datos: perros, estancias, salud y jaulas](data-model-dogs.md)
> - [Auditoría, integridad referencial, permisos y seguridad](data-model-security.md)

---

## 1. Inventario de entidades del MVP (16 tablas)

| # | Nombre técnico | Nombre funcional | Finalidad | Dominio | Fase | Diccionario |
| :-: | :--- | :--- | :--- | :--- | :---: | :--- |
| 1 | `members` | Socios | Ficha administrativa permanente de socios y colaboradores | Socios y actividades | MVP | [data-model-members.md](data-model-members.md#1-tabla-members) |
| 2 | `users` | Usuarios | Identidad digital (Google OAuth), rol, estado e idioma | Socios y actividades | MVP | [data-model-members.md](data-model-members.md#2-tabla-users) |
| 3 | `membership_fees` | Cuotas anuales | Importe mínimo y vigencia por año natural | Socios y actividades | MVP | [data-model-members.md](data-model-members.md#3-tabla-membership_fees) |
| 4 | `membership_payments` | Pagos de cuotas | Transferencias bancarias de cuota y donación adicional | Socios y actividades | MVP | [data-model-members.md](data-model-members.md#4-tabla-membership_payments) |
| 5 | `volunteer_activities` | Catálogo de actividades | Catálogo fijo MVP (`DOG_WALKING`, `CAT_VISITS`, `EVENTS`, `SOCIAL_MEDIA`) | Socios y actividades | MVP | [data-model-members.md](data-model-members.md#5-tabla-volunteer_activities) |
| 6 | `member_activities` | Actividades por socio | Habilitaciones, formación, acompañamiento y experiencia | Socios y actividades | MVP | [data-model-members.md](data-model-members.md#6-tabla-member_activities) |
| 7 | `gpp_licenses` | Licencias GPP | Licencias GPP históricas, vigencia y autorización CAAD | Socios y actividades | MVP | [data-model-members.md](data-model-members.md#7-tabla-gpp_licenses) |
| 8 | `dogs` | Perros | Ficha permanente única (GPP y NO GPP) | Perros | MVP | [data-model-dogs.md](data-model-dogs.md#1-tabla-dogs) |
| 9 | `dog_references` | Referencias CAAD | Referencias administrativas actuales e históricas | Perros | MVP | [data-model-dogs.md](data-model-dogs.md#2-tabla-dog_references) |
| 10 | `dog_stays` | Estancias | Entradas, salidas y presencia física actual en el centro | Perros | MVP | [data-model-dogs.md](data-model-dogs.md#3-tabla-dog_stays) |
| 11 | `dog_status_history` | Histórico de estados | Trazabilidad funcional de cambios de estado del perro | Perros | MVP | [data-model-dogs.md](data-model-dogs.md#4-tabla-dog_status_history) |
| 12 | `dog_pathologies` | Patologías | Patologías libres activas o resueltas por perro | Perros | MVP | [data-model-dogs.md](data-model-dogs.md#5-tabla-dog_pathologies) |
| 13 | `dog_restrictions` | Restricciones | Indicaciones y restricciones de seguridad y paseo | Perros | MVP | [data-model-dogs.md](data-model-dogs.md#6-tabla-dog_restrictions) |
| 14 | `kennels` | Jaulas / Grupos | Jaulas físicas o grupos de convivencia | Perros | MVP | [data-model-dogs.md](data-model-dogs.md#7-tabla-kennels) |
| 15 | `dog_kennel_assignments` | Asignaciones de jaula | Historial y convivencia activa de perros en jaulas | Perros | MVP | [data-model-dogs.md](data-model-dogs.md#8-tabla-dog_kennel_assignments) |
| 16 | `audit_logs` | Auditoría técnica | Registro inmutable de cambios relevantes y procesos | Transversal | MVP | [data-model-security.md](data-model-security.md#1-tabla-audit_logs) |

---

## 2. Diagramas entidad-relación

### A. Diagrama general simplificado del MVP (16 entidades)

> **Nota sobre cardinalidades y relaciones:** `audit_logs` utiliza una referencia polimórfica (`entity_type`, `entity_id`) sin clave foránea física hacia las tablas auditadas. Las referencias secundarias de trazabilidad hacia `users` (`registered_by`, `validated_by`, etc.) se omiten en la vista general para preservar la legibilidad y se detallan en los diagramas de dominio.

```mermaid
erDiagram
    members ||--o| users : "has_account"
    members ||--o{ membership_payments : "pays"
    membership_fees ||--o{ membership_payments : "applies_to"
    members ||--o{ member_activities : "enrolls"
    volunteer_activities ||--o{ member_activities : "defines"
    members ||--o{ gpp_licenses : "holds"

    dogs ||--o{ dog_references : "identified_by"
    dogs ||--o{ dog_stays : "stays_in"
    dogs ||--o{ dog_status_history : "transitions"
    dogs ||--o{ dog_pathologies : "has_health"
    dogs ||--o{ dog_restrictions : "restricted_by"
    dogs ||--o{ dog_kennel_assignments : "assigned_to"
    kennels ||--o{ dog_kennel_assignments : "houses"

    users |o--o{ audit_logs : "triggers_optional"
```

### B. Diagrama detallado del dominio de socios, usuarios y actividades

```mermaid
erDiagram
    members {
        TEXT id PK
        INTEGER membership_number UK
        TEXT first_name
        TEXT last_name
        TEXT status
        TEXT joined_at
        TEXT left_at
    }

    users {
        TEXT id PK
        TEXT member_id FK, UK
        TEXT email UK
        TEXT google_sub UK
        TEXT role
        TEXT status
        TEXT preferred_language
        INTEGER senior_mode
    }

    membership_fees {
        INTEGER year PK
        INTEGER amount_cents
        TEXT valid_from
        TEXT valid_until
        TEXT renewal_deadline
        TEXT created_by FK
    }

    membership_payments {
        TEXT id PK
        TEXT member_id FK
        INTEGER year FK
        INTEGER total_amount_cents
        INTEGER fee_amount_cents
        INTEGER donation_amount_cents
        TEXT payment_method
        TEXT status
        TEXT registered_by FK
    }

    volunteer_activities {
        TEXT id PK
        TEXT code UK
        TEXT name_es
        TEXT name_ca
        INTEGER requires_training
        INTEGER requires_accompaniment
        INTEGER has_calendar
    }

    member_activities {
        TEXT id PK
        TEXT member_id FK
        TEXT activity_id FK
        TEXT status
        TEXT experience_level
        TEXT assigned_by FK
        TEXT training_validated_by FK
        TEXT accompaniment_validated_by FK
        TEXT enabled_by FK
        TEXT experience_validated_by FK
    }

    gpp_licenses {
        TEXT id PK
        TEXT member_id FK
        TEXT license_number
        TEXT issued_at
        TEXT expires_at
        INTEGER caad_authorized
        TEXT validation_status
        TEXT validated_by FK
    }

    members ||--o| users : "0..1_account"
    members ||--o{ membership_payments : "0..N_payments"
    membership_fees ||--o{ membership_payments : "0..N_year_payments"
    members ||--o{ member_activities : "0..N_activities"
    volunteer_activities ||--o{ member_activities : "0..N_assignments"
    members ||--o{ gpp_licenses : "0..N_licenses"
    users ||--o{ membership_fees : "created_by"
    users ||--o{ membership_payments : "registered_by"
    users ||--o{ member_activities : "validates"
    users |o--o{ gpp_licenses : "validated_by"
```

### C. Diagrama detallado del dominio de perros

```mermaid
erDiagram
    dogs {
        TEXT id PK
        TEXT name
        TEXT status
        INTEGER is_gpp
        TEXT walking_status
        TEXT walking_difficulty
        TEXT legacy_last_walk_date
        TEXT last_walk_status
        TEXT health_assessed_at
        TEXT health_updated_by FK
        TEXT media_status
        TEXT promotion_priority
    }

    dog_references {
        TEXT id PK
        TEXT dog_id FK
        TEXT reference UK
        TEXT valid_from
        TEXT valid_until
        INTEGER is_current
    }

    dog_stays {
        TEXT id PK
        TEXT dog_id FK
        TEXT entry_date
        INTEGER is_entry_date_estimated
        TEXT exit_date
        INTEGER is_open
        TEXT registered_by FK
    }

    dog_status_history {
        TEXT id PK
        TEXT dog_id FK
        TEXT previous_status
        TEXT new_status
        TEXT changed_at
        TEXT changed_by FK
    }

    dog_pathologies {
        TEXT id PK
        TEXT dog_id FK
        TEXT name
        TEXT status
        TEXT registered_by FK
        TEXT updated_by FK
    }

    dog_restrictions {
        TEXT id PK
        TEXT dog_id FK
        TEXT restriction_type
        TEXT title
        TEXT status
        TEXT valid_until
        TEXT registered_by FK
        TEXT updated_by FK
    }

    kennels {
        TEXT id PK
        TEXT code UK
        TEXT name
        INTEGER is_active
    }

    dog_kennel_assignments {
        TEXT id PK
        TEXT dog_id FK
        TEXT kennel_id FK
        TEXT assigned_at
        TEXT ended_at
        TEXT assigned_by FK
    }

    dogs ||--o{ dog_references : "1_current_and_history"
    dogs ||--o{ dog_stays : "0..1_open_and_history"
    dogs ||--o{ dog_status_history : "0..N_transitions"
    dogs ||--o{ dog_pathologies : "0..N_pathologies"
    dogs ||--o{ dog_restrictions : "0..N_restrictions"
    dogs ||--o{ dog_kennel_assignments : "0..1_active_and_history"
    kennels ||--o{ dog_kennel_assignments : "0..N_dogs"
```

*(Nota de cardinalidad física vs. obligación funcional: físicamente `dogs` tiene `0..N` filas en `dog_references`, pero funcionalmente todo perro debe tener exactamente una referencia actual válida con `is_current = 1`, garantizable mediante índice único parcial).*

---

## 3. Fuentes de verdad

| Concepto funcional | Fuente de verdad | Naturaleza | Notas |
| :--- | :--- | :--- | :--- |
| Identidad del socio | `members.id` | Almacenado | UUID permanente aunque cause baja. |
| Número de socio | `members.membership_number` | Almacenado | Único, secuencial, no reutilizable. |
| Identidad Google | `users.google_sub` (+ `users.email`) | Almacenado | `google_sub` vinculada tras primer acceso. |
| Rol | `users.role` | Almacenado | `manager` o `member`. |
| Estado de acceso efectivo | `users` + `members` + `membership_payments` + `membership_fees` | Derivado de varias tablas | Evaluado en backend con fecha actual. |
| Cuota anual | `membership_fees` | Almacenado | Único registro por `year`. |
| Pagos confirmados | `membership_payments` (`status = 'confirmed'`) | Almacenado | Histórico completo incluyendo anulaciones. |
| Cumplimiento de cuota | `membership_payments` + `membership_fees` + fecha | Calculado / Derivado | Depende de plazo `31 de enero` para renovaciones. |
| Actividades habilitadas | `member_activities` (`status = 'enabled'`) | Almacenado | Estados independientes por actividad. |
| Formación | `member_activities.training_completed_at` | Almacenado | Validado por gestor. |
| Acompañamiento | `member_activities.accompaniment_completed_at` | Almacenado | Validado por gestor (`DOG_WALKING`). |
| Experiencia del paseador | `member_activities.experience_level` | Almacenado | Solo en `DOG_WALKING`, asignado por gestor. |
| Licencia GPP | `gpp_licenses` | Almacenado (histórico) | Un socio puede tener varias licencias sucesivas. |
| Vigencia de licencia GPP | `gpp_licenses.validation_status`, `caad_authorized`, `expires_at` | Calculado | Caducidad dinámica respecto a fecha evaluada. |
| Identidad permanente del perro | `dogs.id` | Almacenado | Conservado ante adopciones y devoluciones. |
| Referencia actual CAAD | `dog_references` (`is_current = 1`) | Almacenado (única fuente) | API expone atributo calculado `shelter_reference` vía `JOIN`. |
| Referencias históricas | `dog_references` | Histórico almacenado | Incluye referencias numéricas antiguas. |
| Presencia física en el centro | `dog_stays` (`is_open = 1`) | Almacenado | Determina visibilidad para `Socio`. |
| Estado administrativo | `dogs.status` (+ `dog_status_history`) | Almacenado / Histórico | Cambio atómico en ambas tablas. |
| Fecha de primera entrada | `MIN(dog_stays.entry_date)` | Calculado / Derivado | Obligatoria (`entry_date NOT NULL`, real o estimada). |
| Fecha de última entrada | `MAX(dog_stays.entry_date)` | Calculado / Derivado | Basado en `dog_stays` (no duplicado en `dogs`). |
| Último paseo | `dogs.last_walk_status` + `legacy_last_walk_date` (MVP) + `walks` (F2) | Almacenado / Derivado | `known` con fecha; `never_walked`/`unknown` con fecha `NULL`. |
| Días sin pasear | Diferencia entre hoy y último paseo efectivo | Calculado | Nunca almacenado como valor fijo. |
| Edad | Calculada desde `dogs.birth_date` (o `age_category` si falta) | Calculado / Almacenado | Límites de categoría pendientes. |
| Patologías activas | `dog_pathologies` (`status = 'active'`) | Almacenado | Catálogo libre. |
| Estado sanitario | `dog_pathologies` (`active`) + `dogs.health_assessed_at` | Calculado dinámicamente | `has_pathologies` / `no_known_pathologies` / `unknown`. |
| Restricciones | `dog_restrictions` (`status = 'active'`) | Almacenado | `dogs.physical_restrictions` es solo legado/resumen. |
| Compañeros de jaula / Convivencia | `dog_kennel_assignments` (`ended_at IS NULL`) | Calculado / Derivado | Solo 2 estados: vive solo o comparte jaula. |
| Información de difusión | `dogs` (`last_post_at`, `last_reel_at`, `media_status`, `promotion_*`) | Almacenado | `SOCIAL_MEDIA` edita solo los 3 primeros. |
| Auditoría | `audit_logs` | Histórico almacenado | Inmutable; referencia polimórfica. |

---

## 4. Plan de migraciones SQL (propuesta)

Las migraciones futuras residirán en `backend/migrations/` y se ejecutarán en el orden siguiente para garantizar la disponibilidad previa de todas las tablas referenciadas por claves foráneas (sin dependencias circulares):

1. **`0001_members_users.sql`** → `members`, `users` *(sin dependencias previas fuera del par `members` ← `users`)*.
2. **`0002_memberships_activities.sql`** → `membership_fees`, `membership_payments`, `volunteer_activities`, `member_activities`, `gpp_licenses` *(referencian a `members` y `users`)*.
3. **`0003_dogs.sql`** → `dogs`, `dog_references`, `dog_stays`, `dog_status_history` *(referencian a `users` y `dogs`)*.
4. **`0004_dog_health_kennels.sql`** → `dog_pathologies`, `dog_restrictions`, `kennels`, `dog_kennel_assignments` *(referencian a `dogs`, `kennels` y `users`)*.
5. **`0005_audit.sql`** → `audit_logs` *(referencia a `users`)*.

### Datos iniciales, configuración y datos ficticios
- **Separación estricta:**
  - `backend/migrations/` (`0001`–`0005`): exclusivamente migraciones estructurales aplicables sobre una base D1 vacía (`--local`).
  - [backend/seeds/initial_configuration.sql](../backend/seeds/initial_configuration.sql): datos iniciales reales de configuración (podrá ejecutarse posteriormente en otros entornos mediante procedimientos autorizados).
  - Datos ficticios de desarrollo: exclusivos de desarrollo y pruebas locales, nunca en `PRE` ni `PRO`.
- **Catálogo fijo de actividades (`volunteer_activities`):** `DOG_WALKING` (`11111111-1111-4111-8111-111111111101`), `CAT_VISITS` (`11111111-1111-4111-8111-111111111102`), `EVENTS` (`11111111-1111-4111-8111-111111111103`) y `SOCIAL_MEDIA` (`11111111-1111-4111-8111-111111111104`).
- **Cuotas iniciales (`membership_fees`):** `2026` (`1500` céntimos) y `2027` (`2000` céntimos) con `created_by = NULL` (`DEC-009`), sin crear gestores ficticios; el primer gestor real se aprovisionará mediante un procedimiento independiente.
- **Idempotencia y trazabilidad:** `ON CONFLICT(code) DO NOTHING` y `ON CONFLICT(year) DO NOTHING` (sin sobrescribir cambios ni ocultar errores de colisión); la operación inicial queda trazada mediante el archivo versionado, el historial de Git y el procedimiento documentado.

---

## 5. Entidades previstas en futuras fases (nivel conceptual)

> **Alcance:** Propuestas conceptuales sin diccionario definitivo ni migraciones.

- **Fase 1.1 — Digitalización de altas y renovaciones:** `membership_applications`, `application_activities`, `payment_documents`, `notifications` (solicitudes de socios/voluntariado, justificantes, validación y correos).
- **Fase 2 — Calendario:** `calendar_weeks`, `shift_templates`, `shifts`, `volunteer_registrations`, `calendar_assignments`, `calendar_generation_runs`, `walks`, `cat_visits`. Aprovecharán del MVP el acceso efectivo, habilitaciones, licencias GPP, experiencia, `dog_stays.is_open`, `walking_status`, `walking_difficulty`, `legacy_last_walk_date` y `dog_kennel_assignments` activas. Criterios obligatorios y prioridades: restricción de requisitos + prioridad principal (más tiempo sin pasear; `entry_date` para perros nuevos que nunca han paseado; sin inventar fechas desconocidas) + prioridad secundaria (agrupar compañeros de jaula en mismo día y turno sin perjudicar la prioridad principal); confirmar un paseo actualiza inmediatamente la fecha efectiva del último paseo.
- **Fase 3 — Informes y multimedia:** `walk_reports`, `report_media`, `report_reviews`, `dog_media` (informes opcionales, observaciones, incidencias, aprobación selectiva por gestor e integración automatizada con Google Drive).
- **Futuros evolutivos:** gestión de formaciones, ferias, comunicaciones, *crowdfunding*, concursos, estadísticas, catálogo dinámico de actividades y consulta/exportación de `audit_logs`.

---

## 6. Validación conceptual del modelo (cobertura de casos de uso)

*(Cobertura conceptual sobre el diseño de las 16 tablas; no representa pruebas técnicas ejecutadas).*

### Socios, usuarios y actividades

| Caso de uso | Entidades implicadas | Restricciones relevantes | Cobertura | Fase | Pendientes |
| :--- | :--- | :--- | :---: | :---: | :--- |
| Socio colaborador sin actividades | `members`, `membership_payments` | Sin filas en `member_activities` | Completa | MVP | — |
| Socio con varias actividades | `members`, `volunteer_activities`, `member_activities` | `UNIQUE(member_id, activity_id)` | Completa | MVP | — |
| Gestor que también es paseador | `users`, `member_activities`, `gpp_licenses` | `role='manager'` + fila `DOG_WALKING` | Completa | MVP | — |
| Cuenta Google previamente autorizada | `users` | `email` previo + vínculo `google_sub` | Completa | MVP | Config OAuth |
| Socio sin cuenta de acceso | `members` | `0..1` hacia `users` | Completa | MVP | — |
| Impago y renovación posterior | `users`, `members`, `membership_fees`, `membership_payments` | Cálculo en backend; no borra habilitaciones | Completa | MVP | Pagos parciales |
| Alta de nuevo socio y pago > mínimo | `members`, `membership_payments` | `total = fee + donation` | Completa | MVP | Numeración previa |
| Baja y reincorporación | `members`, `member_activities` | Conserva `membership_number`; reutiliza actividad | Completa | MVP | Política RGPD / reactivación |
| Suspensión de una actividad | `member_activities` | Estados independientes por actividad | Completa | MVP | — |
| Licencia GPP caducada | `gpp_licenses` | Calculada por `expires_at`; no impide NO GPP | Completa | MVP | Storage privado ref. |
| Diferentes niveles de experiencia | `member_activities`, `dogs` | Matriz compatibilidad en `DOG_WALKING` | Completa | MVP/F2 | — |
| Protección del último gestor activo | `users` | Operación atómica en backend | Completa | MVP | Gestor inicial |

### Perros

| Caso de uso | Entidades implicadas | Restricciones relevantes | Cobertura | Fase | Pendientes |
| :--- | :--- | :--- | :---: | :---: | :--- |
| Dos perros con el mismo nombre | `dogs` | Sin `UNIQUE` en `name`; PK UUID | Completa | MVP | — |
| Perro con varias referencias históricas | `dogs`, `dog_references` | `UNIQUE(reference)` + 1 `is_current=1` | Completa | MVP | — |
| Perro adoptado y devuelto | `dogs`, `dog_stays`, `dog_status_history` | Mismo `dogs.id`; nueva estancia | Completa | MVP | — |
| Perro presente vs. histórico | `dogs`, `dog_stays` | Presencia por `is_open=1` | Completa | MVP | — |
| Perro con varias patologías / restricciones | `dog_pathologies`, `dog_restrictions` | `0..N` filas; sin borrado físico | Completa | MVP | Vencimiento `valid_until` |
| Perro no autorizado para salir | `dogs` | `walking_status != 'allowed'` | Completa | MVP | — |
| Perro nunca paseado vs. fecha desconocida | `dogs` | `last_walk_status` (`known` / `never_walked` / `unknown`) | Completa | MVP/F2 | — |
| Cambio de jaula | `dog_kennel_assignments`, `audit_logs` | Cierre + apertura atómica; 1 `ended_at IS NULL` | Completa | MVP | — |
| Perro que vive solo vs. comparte jaula | `kennels`, `dog_kennel_assignments` | Calculado desde asignaciones activas (sin jaulas ficticias) | Completa | MVP | — |
| Edición difusión por `SOCIAL_MEDIA` | `dogs`, `member_activities`, `audit_logs` | Solo `last_post_at`, `last_reel_at`, `media_status` | Completa | MVP | — |
| Archivo sin eliminación física | `dogs`, `dog_stays`, `dog_status_history` | Estados de salida + cierre de estancia | Completa | MVP | — |

### Seguridad

| Caso de uso | Entidades implicadas | Restricciones relevantes | Cobertura | Fase | Pendientes |
| :--- | :--- | :--- | :---: | :---: | :--- |
| Socio intenta consultar otro socio / perro histórico | `users`, `members`, `dogs`, `dog_stays` | Validación de IDs y visibilidad en backend | Completa | MVP | — |
| `SOCIAL_MEDIA` intenta editar otros campos | `users`, `member_activities`, `dogs` | Whitelist de campos en backend | Completa | MVP | — |
| Usuario intenta alterar su rol | `users` | Ignorar rol del cliente; solo `manager` | Completa | MVP | — |
| Modificación relevante / proceso automático | `audit_logs` | `user_id` nullable; campos explícitos | Completa | MVP | Retención `audit_logs` |
| Protección de documentación personal | `members`, `gpp_licenses`, `membership_payments` | Sin binarios en D1; separación en Drive | Completa | MVP/F1.1 | Permisos Drive y RGPD |

---

## 7. Registro consolidado de decisiones

| ID | Área | Decisión o cuestión pendiente | Estado | Entidades afectadas | Impacto / Categoría | Límite para resolverla | Referencia |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `DEC-001` | Arquitectura | Monorepo React+Vite+Workers+D1, Google OAuth, Google Drive (sin R2), DEV/PRE/PRO | `approved` | Todas | Base técnica | Resuelta | [functional-specification.md](functional-specification.md) |
| `DEC-002` | Roles | Exclusivamente 2 roles (`manager`, `member`) + permisos acumulativos por actividad | `approved` | `users`, `member_activities` | Seguridad / Modelo | Resuelta | [data-model-security.md](data-model-security.md) |
| `DEC-003` | Cuotas | Importes 2026 (`1500` cént.) y 2027 (`2000` cént.), solo `bank_transfer` | `approved` | `membership_fees`, `membership_payments` | Negocio | Resuelta | [data-model-members.md](data-model-members.md) |
| `DEC-004` | Socios | Campos personales opcionales en BD para históricos (`NOT NULL` solo `id`, `membership_number`, `first_name`, `last_name`, `status`, `created_at`, `updated_at`); 8 campos obligatorios en altas nuevas desde backend + filtro «Datos incompletos» | `approved` | `members` | Resuelta (migraciones) | Resuelta | [data-model-members.md](data-model-members.md#1-tabla-members) |
| `DEC-005` | Usuarios | Idioma predeterminado catalán (`preferred_language TEXT NOT NULL DEFAULT 'ca'`) | `approved` | `users` | Resuelta (migraciones) | Resuelta | [data-model-members.md](data-model-members.md#2-tabla-users) |
| `DEC-006` | Perros | `dog_references` como única fuente de verdad de referencias CAAD (sin columna `dogs.shelter_reference`) | `approved` | `dogs`, `dog_references` | Resuelta (migraciones) | Resuelta | [data-model-dogs.md](data-model-dogs.md#2-tabla-dog_references) |
| `DEC-007` | Perros | Estado sanitario calculado dinámicamente desde `dog_pathologies` + `dogs.health_assessed_at` (sin columna `dogs.health_status`) | `approved` | `dogs`, `dog_pathologies` | Resuelta (migraciones) | Resuelta | [data-model-dogs.md](data-model-dogs.md#1-tabla-dogs) |
| `DEC-008` | Perros | Histórico de paseos con `last_walk_status` (`known` / `never_walked` / `unknown`, `DEFAULT 'unknown'`) + `legacy_last_walk_date` (sin `has_never_walked`) | `approved` | `dogs` | Resuelta (migraciones) | Resuelta | [data-model-dogs.md](data-model-dogs.md#c-información-de-paseos) |
| `DEC-009` | Cuotas/Seed | `membership_fees.created_by` nullable exclusivamente para configuración inicial (`2026`/`2027`) sin gestores ficticios | `approved` | `users`, `membership_fees` | Resuelta (migraciones) | Resuelta | [data-model.md](#4-plan-de-migraciones) |
| `DEC-010` | Perros | Convivencia exclusivamente binaria (vive solo / comparte jaula) calculada desde `dog_kennel_assignments`, sin columna redundante ni estado desconocido | `approved` | `kennels`, `dog_kennel_assignments` | Resuelta (migraciones) | Resuelta | [data-model-dogs.md](data-model-dogs.md#8-tabla-dog_kennel_assignments) |
| `DEC-011` | Perros | Fecha de entrada obligatoria (`dog_stays.entry_date NOT NULL`) + `is_entry_date_estimated` (`DEFAULT 0`); `dog_stays` como única fuente de verdad | `approved` | `dog_stays` | Resuelta (migraciones) | Resuelta | [data-model-dogs.md](data-model-dogs.md#3-tabla-dog_stays) |
| `DEC-012` | Socios | Confirmación de numeración existente de socios y último número asignado | `pending` | `members` | **C. Bloquea importación real** | Antes de importar datos | [data-model-members.md](data-model-members.md#1-tabla-members) |
| `DEC-013` | Pagos | Tratamiento de pagos parciales, múltiples pagos en el mismo año, duplicados y recálculo tras cambio de cuota | `pending` | `membership_payments`, `membership_fees` | **B. Bloquea funcionalidad de pagos** | Antes de implementar pagos | [data-model-members.md](data-model-members.md#4-tabla-membership_payments) |
| `DEC-014` | Actividades | Transiciones de reactivación desde `enabled`/`suspended` hacia `pending_training`/`pending_accompaniment` | `pending` | `member_activities` | **B. Bloquea lógica de actividades** | Antes de implementar actividades | [data-model-members.md](data-model-members.md#6-tabla-member_activities) |
| `DEC-015` | Perros | Límites exactos de edad para `puppy`, `young`, `adult`, `senior` | `pending` | `dogs` | **B. Bloquea lógica de cálculo** | Antes de implementar ficha/filtros | [data-model-dogs.md](data-model-dogs.md#1-tabla-dogs) |
| `DEC-016` | Salud | Comportamiento de `dog_restrictions` al vencer `valid_until` | `pending` | `dog_restrictions` | **B. Bloquea lógica de restricciones** | Antes de implementar restricciones | [data-model-dogs.md](data-model-dogs.md#6-tabla-dog_restrictions) |
| `DEC-017` | Autenticación | Detalles técnicos de sesiones, cookies, cambio de cuenta Google y OAuth definitivo | `pending` | `users` | **B. Bloquea implementación de login** | Antes de implementar auth | [data-model-security.md](data-model-security.md#4-autenticación-y-autorización) |
| `DEC-018` | Multimedia | Organización de carpetas, titularidad, permisos, revocación e identidad de Google Drive | `pending` | `dogs`, `gpp_licenses`, `membership_payments` | **B/D. Bloquea docs privados y Fase 3** | Antes de docs privados / Fase 3 | [data-model-security.md](data-model-security.md#8-google-drive-y-multimedia) |
| `DEC-019` | Importación | Limpieza y revisión humana de los Google Sheets originales | `pending` | `dogs`, `dog_references`, `dog_stays`, `members` | **C. Bloquea importación real** | Antes de importar datos reales | [data-model-dogs.md](data-model-dogs.md#12-riesgos-en-la-importación-de-datos-desde-google-sheets) |
| `DEC-020` | Seguridad | Revisión/resolución de `SEC-001` (`ws` en Wrangler/Miniflare) | `pending` | Entorno desarrollo | **D. Bloquea producción** | Antes del primer despliegue | [technical-debt.md](technical-debt.md) |
| `DEC-021` | Infraestructura | Aprovisionamiento remoto de `PRE` y `PRO` en Cloudflare y enrutamiento `/api/*` | `pending` | Infraestructura | **D. Bloquea producción** | Antes del primer despliegue | [environments.md](environments.md) |
| `DEC-022` | Legal / RGPD | Política de conservación, anonimización, supresión, retención de `audit_logs`, backups y validación RGPD | `pending` | `members`, `users`, `audit_logs` | **D. Bloquea producción** | Antes de salida a `PRO` | [data-model-security.md](data-model-security.md#7-protección-de-datos-personales) |
| `DEC-023` | Calendario | Criterios adicionales de optimización en calendario automático | `deferred` | Entidades Fase 2 | **E. Pospuesta a Fase 2** | Antes de Fase 2 | [data-model-dogs.md](data-model-dogs.md#9-requisitos-futuros-del-calendario-automático-fase-2) |

---

## 8. Criterios de aceptación de la Fase 4

- [x] Documentación funcional completa ([functional-specification.md](functional-specification.md)).
- [x] Diccionario de datos de las 16 tablas ([data-model-members.md](data-model-members.md), [data-model-dogs.md](data-model-dogs.md), [data-model-security.md](data-model-security.md)).
- [x] Diagramas entidad-relación coherentes ([data-model.md](data-model.md#2-diagramas-entidad-relación)).
- [x] Decisiones bloqueantes de migraciones resueltas (`DEC-004` a `DEC-011` aprobadas).
- [x] Migraciones SQL versionadas en `backend/migrations/` (`0001` a `0005` creadas y validadas en SQLite en memoria).
- [x] Migraciones aplicadas correctamente en D1 local (`--local` el `2026-12-04`; persistencia en `backend/.wrangler/state/v3/d1`, `PRAGMA foreign_keys = 1`, `PRAGMA foreign_key_check` sin errores; nota: `PRAGMA integrity_check` está restringido en D1 con `SQLITE_AUTH`).
- [x] Claves foráneas validadas en SQLite/D1.
- [x] Restricciones (`UNIQUE`, `CHECK`, índices parciales) verificadas en SQLite en memoria y presentes en `sqlite_schema` de D1 local.
- [x] Configuración inicial aplicada de forma idempotente en D1 local (`backend/seeds/initial_configuration.sql`: 4 actividades y 2 cuotas; datos ficticios todavía pendientes para la tarea 4.11).
- [ ] Pruebas positivas y negativas de integridad ejecutadas.
- [ ] Pruebas de operaciones relevantes ejecutadas.
- [ ] Documentación actualizada conforme al esquema finalmente implementado.
- [ ] Revisión final de cambios.
- [ ] Commit y push a GitHub.
