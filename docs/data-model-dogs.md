# Diccionario de datos: perros, estancias, salud y jaulas

Este documento define el diccionario de datos conceptual y técnico de las **8 entidades** del MVP de **VoluntaCAAD** relacionadas con la gestión de perros, además de los requisitos del futuro calendario automático, listado, permisos, integridad referencial y riesgos de importación.

> **Nota:** Este documento describe el diseño objetivo del modelo de datos en Cloudflare D1 (SQLite). No supone la creación de tablas ni migraciones SQL en esta fase, distingue explícitamente entre **requisitos aprobados** y **propuestas técnicas**, y deja abiertas las decisiones funcionales pendientes.

---

## Convenciones técnicas generales

- **Nombres de tablas:** inglés, plural y `snake_case`.
- **Nombres de campos:** inglés y `snake_case`.
- **Identificadores (`id`):** UUID v4 almacenados como `TEXT`.
- **Booleanos:** `INTEGER` con valores `0` (falso) y `1` (verdadero) mediante restricción `CHECK`.
- **Fechas y marcas temporales:** `TEXT` en formato **ISO 8601**; marcas de fecha y hora (`*_at`) en **UTC**, y fechas de calendario (`*_date`, `valid_from`, `valid_until`) en formato `YYYY-MM-DD`.
- **Campos opcionales:** permiten `NULL`.
- **Conservación del histórico:** claves foráneas explícitas sin `ON DELETE CASCADE` para registros históricos.
- **Multimedia:** no almacenar fotografías, vídeos ni documentos binarios en D1; **Google Drive** es el repositorio multimedia.
- **Compatibilidad:** SQLite / Cloudflare D1.

---

## 1. Tabla `dogs`

### Finalidad
Representa la ficha permanente de cada perro en un catálogo único (GPP y NO GPP). Cada perro conserva su UUID original aunque sea adoptado, devuelto al centro o cambie su referencia administrativa.

### Campos

#### A. Datos identificativos

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Sí | UUID v4 | — | Identificador único permanente del perro (PK). |
| `name` | `TEXT` | Sí | Texto no vacío | — | Nombre del perro (puede repetirse entre distintos perros). |
| `breed` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Raza o cruce indicado. |
| `sex` | `TEXT` | No | `male`, `female`, `unknown` o `NULL` | `'unknown'` | Sexo del perro. |
| `birth_date` | `TEXT` | No | Fecha ISO (`YYYY-MM-DD`) o `NULL` | `NULL` | Fecha de nacimiento (real o estimada). |
| `is_birth_date_estimated` | `INTEGER` | No | `0`, `1` o `NULL` | `NULL` | Indica si `birth_date` es estimada. |
| `age_category` | `TEXT` | No | `puppy`, `young`, `adult`, `senior`, `unknown` o `NULL` | `'unknown'` | Categoría de edad (se conserva cuando no hay `birth_date`). |
| `size_category` | `TEXT` | No | `small` (<10 kg), `medium` (10–20 kg), `large` (>20 kg), `unknown` | `'unknown'` | Categoría de tamaño. |
| `is_gpp` | `INTEGER` | Sí | `0`, `1` | `0` | Clasificación GPP explícita (no se deduce de la raza). |
| `origin` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Procedencia del perro. |

#### B. Estado administrativo

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `status` | `TEXT` | Sí | `available`, `pre_adopted`, `adopted`, `reclaimed`, `fostered`, `therapeutic_foster`, `deceased`, `inactive`, `unknown` | `'unknown'` | Estado administrativo actual del perro. |
| `status_notes` *(propuesta técnica)* | `TEXT` | No | Texto libre o `NULL` | `NULL` | Observaciones breves sobre el estado administrativo actual. |

#### C. Información de paseos

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `walking_status` | `TEXT` | Sí | `allowed`, `temporarily_restricted`, `staff_only`, `not_allowed`, `pending_assessment` | `'pending_assessment'` | Autorización independiente para pasear. |
| `walking_difficulty` | `TEXT` | Sí | `very_easy`, `easy`, `moderate`, `difficult`, `unknown` | `'unknown'` | Dificultad del paseo asignada por el gestor. |
| `walking_restriction_reason` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Motivo resumido de restricción o prohibición de paseo. |
| `walking_notes` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Indicaciones generales de paseo. |
| `max_walk_minutes` | `INTEGER` | No | Entero `> 0` o `NULL` | `NULL` | Duración máxima recomendada en minutos. |
| `legacy_last_walk_date` | `TEXT` | No | Fecha ISO (`YYYY-MM-DD`) o `NULL` | `NULL` | Fecha del último paseo conocido antes de VoluntaCAAD. |
| `last_walk_status` | `TEXT` | Sí | `known`, `never_walked`, `unknown` | `'unknown'` | Estado del histórico de paseos (`known` requiere fecha; `never_walked` y `unknown` implican fecha `NULL`). |

#### D. Comportamiento y compatibilidad

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `dog_reactivity` | `TEXT` | Sí | `reactive`, `non_reactive`, `occasionally_reactive`, `unknown` | `'unknown'` | Reactividad frente a otros perros. |
| `male_dog_compatibility` | `TEXT` | Sí | `compatible`, `incompatible`, `selective`, `unknown` | `'unknown'` | Compatibilidad con machos. |
| `female_dog_compatibility` | `TEXT` | Sí | `compatible`, `incompatible`, `selective`, `unknown` | `'unknown'` | Compatibilidad con hembras. |
| `cat_compatibility` | `TEXT` | Sí | `compatible`, `incompatible`, `unknown` | `'unknown'` | Compatibilidad con gatos. |
| `child_compatibility` | `TEXT` | Sí | `compatible`, `incompatible`, `unknown` | `'unknown'` | Compatibilidad con niños. |
| `behavior_notes` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Observaciones de comportamiento. |

#### E. Socialización y ferias *(propuesta técnica para conservar datos existentes)*

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `socialization_notes` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Observaciones de socialización importadas o registradas. |
| `last_socialization_at` | `TEXT` | No | Fecha o fecha-hora ISO 8601 o `NULL` | `NULL` | Fecha de última socialización registrada. |
| `event_notes` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Observaciones sobre participación en ferias. |

#### F. Información sanitaria

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `health_assessed_at` | `TEXT` | No | Fecha y hora ISO 8601 UTC o `NULL` | `NULL` | Fecha de la última revisión sanitaria registrada (para calcular el estado sanitario). |
| `health_notes` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Observaciones sanitarias generales. |
| `special_care_notes` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Cuidados especiales requeridos. |
| `physical_restrictions` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Resumen textual legado; las restricciones estructuradas residen en `dog_restrictions`. |
| `health_updated_at` | `TEXT` | No | Fecha y hora ISO 8601 UTC o `NULL` | `NULL` | Última actualización sanitaria. |
| `health_updated_by` | `TEXT` | No | UUID (`FK -> users.id`) o `NULL` | `NULL` | Gestor que actualizó la información sanitaria. |

#### G. Multimedia y difusión

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `official_profile_url` | `TEXT` | No | URL o `NULL` | `NULL` | Enlace a ficha oficial externa. |
| `external_adoption_url` | `TEXT` | No | URL o `NULL` | `NULL` | Enlace a portal externo de adopción. |
| `drive_folder_url` | `TEXT` | No | URL de Google Drive o `NULL` | `NULL` | Enlace a la carpeta multimedia existente en Google Drive. |
| `profile_image_reference` | `TEXT` | No | Referencia/URL en Drive o `NULL` | `NULL` | Referencia a la fotografía principal. |
| `last_post_at` | `TEXT` | No | Fecha y hora ISO 8601 UTC o `NULL` | `NULL` | Última publicación en redes (editable por `SOCIAL_MEDIA`). |
| `last_reel_at` | `TEXT` | No | Fecha y hora ISO 8601 UTC o `NULL` | `NULL` | Último *reel* publicado (editable por `SOCIAL_MEDIA`). |
| `media_status` | `TEXT` | Sí | `available`, `insufficient`, `unavailable`, `unknown` | `'unknown'` | Disponibilidad de material multimedia (editable por `SOCIAL_MEDIA`). |
| `promotion_priority` | `TEXT` | Sí | `normal`, `urgent`, `special` | `'normal'` | Prioridad de difusión (independiente de la prioridad de paseo). |
| `promotion_notes` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Notas de difusión. |

#### H. Trazabilidad

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `created_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de creación de la ficha. |
| `updated_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de última actualización de la ficha. |

### Claves, restricciones e índices recomendados
- **Clave primaria:** `PRIMARY KEY (id)`
- **Claves foráneas:** `FOREIGN KEY (health_updated_by) REFERENCES users(id)`
- **Restricciones `CHECK`:** sobre `is_birth_date_estimated`, `is_gpp`, `sex`, `age_category`, `size_category`, `status`, `walking_status`, `walking_difficulty`, `last_walk_status` (y coherencia con `legacy_last_walk_date`), `dog_reactivity`, `male_dog_compatibility`, `female_dog_compatibility`, `cat_compatibility`, `child_compatibility`, `media_status`, `promotion_priority`, y `max_walk_minutes > 0`.
- **Índices recomendados:**
  - `INDEX idx_dogs_name ON dogs(name)`
  - `INDEX idx_dogs_status ON dogs(status)`
  - `INDEX idx_dogs_is_gpp ON dogs(is_gpp)`
  - `INDEX idx_dogs_walking ON dogs(walking_status, walking_difficulty)`
  - `INDEX idx_dogs_last_walk ON dogs(last_walk_status, legacy_last_walk_date)`

### Reglas de negocio y fuentes de verdad
- **Sin microchip inicial:** no se incluye `microchip_number` en el MVP.
- **Referencia CAAD (`DEC-006`):** `dog_references` (`is_current = 1`) es la **única fuente de verdad**; no existe columna física `shelter_reference` en `dogs`. La API podrá exponer un atributo calculado `shelter_reference` mediante `JOIN`.
- **Fechas de estancia (`DEC-011`):** `dog_stays` es la única fuente de verdad de `first_entry_date` (`MIN(entry_date)`), `last_entry_date` (`MAX(entry_date)`) y presencia física (`is_open = 1`). No se duplican en `dogs`.
- **Estado sanitario calculado (`DEC-007`):** no existe columna física `health_status` en `dogs`. Se calcula dinámicamente: `has_pathologies` si existe al menos una patología `active` en `dog_pathologies`; `no_known_pathologies` si no hay activas y existe `health_assessed_at`; `unknown` si no hay activas ni `health_assessed_at`.
- **Histórico de paseos (`DEC-008`):** en el MVP combina `last_walk_status` y `legacy_last_walk_date` (`known` requiere fecha; `never_walked` y `unknown` tienen `legacy_last_walk_date = NULL`). En Fase 2 se tomará la fecha más reciente entre el histórico importado y los paseos confirmados en `walks`. Los días sin pasear siempre se calculan dinámicamente.
- **Convivencia (`DEC-010`):** no se añaden columnas redundantes en `dogs`; la convivencia (`vive solo` o `comparte jaula`) se calcula desde `dog_kennel_assignments`.

### Ejemplo con datos ficticios

```json
{
  "id": "10000000-0000-4000-8000-000000000001",
  "name": "Brisa",
  "breed": "Mestizo",
  "sex": "female",
  "birth_date": "2022-04-01",
  "is_birth_date_estimated": 1,
  "age_category": "adult",
  "size_category": "medium",
  "is_gpp": 0,
  "origin": "Abandono",
  "status": "available",
  "status_notes": null,
  "walking_status": "allowed",
  "walking_difficulty": "easy",
  "walking_restriction_reason": null,
  "walking_notes": "Pasea tranquila con arnés.",
  "max_walk_minutes": null,
  "legacy_last_walk_date": "2026-11-28",
  "last_walk_status": "known",
  "dog_reactivity": "non_reactive",
  "male_dog_compatibility": "compatible",
  "female_dog_compatibility": "selective",
  "cat_compatibility": "unknown",
  "child_compatibility": "unknown",
  "behavior_notes": null,
  "socialization_notes": null,
  "last_socialization_at": null,
  "event_notes": null,
  "health_assessed_at": "2026-11-20T10:00:00Z",
  "health_notes": null,
  "special_care_notes": null,
  "physical_restrictions": null,
  "health_updated_at": "2026-11-20T10:00:00Z",
  "health_updated_by": "c1b2c3d4-e5f6-4789-a012-000000000099",
  "official_profile_url": null,
  "external_adoption_url": null,
  "drive_folder_url": "https://drive.google.com/drive/folders/ejemplo",
  "profile_image_reference": null,
  "last_post_at": "2026-11-15T18:00:00Z",
  "last_reel_at": null,
  "media_status": "available",
  "promotion_priority": "normal",
  "promotion_notes": null,
  "created_at": "2025-05-10T09:00:00Z",
  "updated_at": "2026-11-28T12:00:00Z"
}
```

### Decisiones pendientes
- Límites exactos de edad para calcular `puppy`, `young`, `adult` y `senior` a partir de `birth_date`.

---

## 2. Tabla `dog_references`

### Finalidad
Conserva todas las referencias administrativas actuales e históricas asociadas a un perro (incluidas referencias numéricas antiguas) sin alterar su `id` permanente.

### Campos

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Sí | UUID v4 | — | Identificador único del registro (PK). |
| `dog_id` | `TEXT` | Sí | UUID (`FK -> dogs.id`) | — | Perro asociado. |
| `reference` | `TEXT` | Sí | Texto no vacío | — | Referencia administrativa del CAAD. |
| `valid_from` | `TEXT` | No | Fecha ISO (`YYYY-MM-DD`) o `NULL` | `NULL` | Inicio de vigencia (si se conoce). |
| `valid_until` | `TEXT` | No | Fecha ISO (`YYYY-MM-DD`) o `NULL` | `NULL` | Fin de vigencia (si se conoce). |
| `is_current` | `INTEGER` | Sí | `0`, `1` | `0` | Indica si es la referencia vigente actual (`1`). |
| `notes` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Notas sobre cambio o importación. |
| `created_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de creación. |
| `updated_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de última actualización. |

### Claves, restricciones e índices recomendados
- **PK:** `PRIMARY KEY (id)` · **FK:** `FOREIGN KEY (dog_id) REFERENCES dogs(id)`
- **Unicidad global:** `UNIQUE (reference)` (una referencia identifica a un único perro y nunca se reutiliza).
- **Índice único parcial:** `CREATE UNIQUE INDEX idx_dog_references_one_current ON dog_references(dog_id) WHERE is_current = 1` (solo una referencia actual por perro).
- **CHECK:** `is_current IN (0, 1)`.

### Reglas (`DEC-006`)
- `dog_references` es la **única fuente de verdad** de las referencias administrativas; no existe columna física `shelter_reference` en `dogs`.
- El alta completa de un perro exige crear atómicamente el registro en `dogs` y su referencia inicial en `dog_references` (`is_current = 1`).
- Los cambios de referencia desactivan la referencia previa (`is_current = 0`), insertan la nueva (`is_current = 1`) de forma atómica y quedan auditados.
- Las respuestas de la API pueden exponer el atributo calculado `shelter_reference` mediante `JOIN` con `is_current = 1`; la búsqueda del listado permite localizar perros por referencias actuales e históricas.
- Los conflictos detectados durante la importación se resolverán manualmente.

### Ejemplo con datos ficticios

```json
{
  "id": "20000000-0000-4000-8000-000000000001",
  "dog_id": "10000000-0000-4000-8000-000000000001",
  "reference": "0418",
  "valid_from": null,
  "valid_until": "2025-05-10",
  "is_current": 0,
  "notes": "Referencia numérica previa importada",
  "created_at": "2025-05-10T09:00:00Z",
  "updated_at": "2025-05-10T09:00:00Z"
}
```

### Decisiones pendientes
- Ninguna en el MVP (`DEC-006` aprobada).

---

## 3. Tabla `dog_stays`

### Finalidad
Registra los diferentes periodos de estancia de cada perro en el CAAD y actúa como fuente de verdad de su presencia física actual y de su histórico de entradas/salidas.

### Campos

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Sí | UUID v4 | — | Identificador único de la estancia (PK). |
| `dog_id` | `TEXT` | Sí | UUID (`FK -> dogs.id`) | — | Perro asociado. |
| `entry_date` | `TEXT` | Sí | Fecha ISO (`YYYY-MM-DD`) | — | Fecha de entrada al CAAD (obligatoria; real o estimada). |
| `is_entry_date_estimated` | `INTEGER` | Sí | `0`, `1` | `0` | Indica si `entry_date` es estimada (`1`) o real (`0`). |
| `exit_date` | `TEXT` | No | Fecha ISO (`YYYY-MM-DD`) o `NULL` | `NULL` | Fecha de salida (`NULL` si sigue abierta). |
| `entry_reason` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Motivo de entrada (abandono, devolución, etc.). |
| `exit_reason` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Motivo de salida (adopción, acogida, etc.). |
| `is_open` | `INTEGER` | Sí | `0`, `1` | — | Indica si la estancia está actualmente abierta (`1`) o cerrada (`0`); valor explícito obligatorio. |
| `notes` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Observaciones de la estancia. |
| `registered_by` | `TEXT` | Sí | UUID (`FK -> users.id`) | — | Gestor que registra la estancia. |
| `created_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de creación. |
| `updated_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de última actualización. |

### Claves, restricciones e índices recomendados
- **PK:** `PRIMARY KEY (id)` · **FKs:** `dogs(id)`, `users(id)`
- **CHECK:** `is_open IN (0, 1)`, `is_entry_date_estimated IN (0, 1)`, validación de calendario `YYYY-MM-DD` (`GLOB`, `NOT LIKE '0000-%'` y `date(..., '+0 days') IS ...`) en `entry_date` y `exit_date`, `exit_date IS NULL OR exit_date >= entry_date`, y `is_open = 0 OR exit_date IS NULL` (una estancia abierta no puede tener fecha de salida).
- **Índice único parcial:** `CREATE UNIQUE INDEX idx_dog_stays_one_open ON dog_stays(dog_id) WHERE is_open = 1` (como máximo una estancia abierta simultáneamente por perro).
- **Índice:** `INDEX idx_dog_stays_dog_entry ON dog_stays(dog_id, entry_date)`.

### Reglas de negocio e indicadores (`DEC-011`)
- `dog_stays` es la fuente de verdad de la presencia física actual (`is_open = 1`), `first_entry_date` (`MIN(entry_date)`), `last_entry_date` (`MAX(entry_date)`) y el histórico de estancias.
- Todos los perros deben disponer obligatoriamente de una fecha de entrada (`entry_date NOT NULL`); las nuevas altas exigen fecha real (`is_entry_date_estimated = 0`).
- **Importación histórica:** si falta la fecha real pero existe referencia con año identificable (usando la referencia histórica más antigua si hay varias), se asigna `YYYY-01-01` con `is_entry_date_estimated = 1`. Si la referencia es exclusivamente numérica sin fecha real, el registro queda como incidencia de importación para revisión manual y **no se importa** a la base definitiva hasta resolverlo.
- Un reingreso abre una nueva estancia sin sustituir `first_entry_date`; el gestor puede corregir posteriormente una fecha estimada pasando `is_entry_date_estimated` a `0` (auditado).
- Las fechas estimadas y los indicadores de duración basados en ellas se distinguirán visualmente como aproximados.
- No se permiten solapamientos entre estancias; el cierre de estancia y el cambio de `dogs.status` deben ejecutarse de forma atómica.
- **Indicadores futuros:** fecha de primera entrada, fecha de última entrada, tiempo de estancia actual, tiempo acumulado, número de adopciones y número de devoluciones.

### Ejemplo con datos ficticios

```json
{
  "id": "30000000-0000-4000-8000-000000000001",
  "dog_id": "10000000-0000-4000-8000-000000000001",
  "entry_date": "2025-05-10",
  "is_entry_date_estimated": 0,
  "exit_date": null,
  "entry_reason": "Recogida municipal",
  "exit_reason": null,
  "is_open": 1,
  "notes": null,
  "registered_by": "c1b2c3d4-e5f6-4789-a012-000000000099",
  "created_at": "2025-05-10T09:00:00Z",
  "updated_at": "2025-05-10T09:00:00Z"
}
```

### Decisiones pendientes
- Ninguna en el MVP (`DEC-011` aprobada).

---

## 4. Tabla `dog_status_history`

### Finalidad
Registra el histórico funcional inmutable de los cambios de estado administrativo de cada perro (complementario a `audit_logs`, que recoge la trazabilidad técnica).

### Campos

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Sí | UUID v4 | — | Identificador único del registro (PK). |
| `dog_id` | `TEXT` | Sí | UUID (`FK -> dogs.id`) | — | Perro asociado. |
| `previous_status` | `TEXT` | No | Estados válidos de `dogs.status` o `NULL` | `NULL` | Estado anterior (`NULL` en el registro inicial). |
| `new_status` | `TEXT` | Sí | Estados válidos de `dogs.status` | — | Nuevo estado administrativo. |
| `changed_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Momento efectivo del cambio. |
| `changed_by` | `TEXT` | No | UUID (`FK -> users.id`) o `NULL` | `NULL` | Gestor responsable (`NULL` en importaciones o procesos automáticos). |
| `reason` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Motivo del cambio. |
| `notes` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Observaciones adicionales. |
| `created_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de inserción del registro. |

### Claves, restricciones e índices recomendados
- **PK:** `PRIMARY KEY (id)` · **FKs:** `dogs(id)`, `users(id)`
- **CHECK:** `previous_status` (si no es `NULL`) y `new_status` deben pertenecer al dominio de `dogs.status`.
- **Índice:** `INDEX idx_dog_status_history_dog_changed ON dog_status_history(dog_id, changed_at DESC)`.

### Reglas de negocio
- Todo cambio de `dogs.status` debe insertar atómicamente un registro en `dog_status_history`.
- Los registros son inmutables desde la operativa habitual (no se editan ni eliminan).

### Ejemplo con datos ficticios

```json
{
  "id": "40000000-0000-4000-8000-000000000001",
  "dog_id": "10000000-0000-4000-8000-000000000001",
  "previous_status": null,
  "new_status": "available",
  "changed_at": "2025-05-10T09:00:00Z",
  "changed_by": "c1b2c3d4-e5f6-4789-a012-000000000099",
  "reason": "Alta inicial en catálogo",
  "notes": null,
  "created_at": "2025-05-10T09:00:00Z"
}
```

### Decisiones pendientes
- Ninguna adicional.

---

## 5. Tabla `dog_pathologies`

### Finalidad
Registra individualmente las patologías diagnosticadas a cada perro y su evolución (`active` / `resolved`), sin catálogo cerrado.

### Campos

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Sí | UUID v4 | — | Identificador único de la patología (PK). |
| `dog_id` | `TEXT` | Sí | UUID (`FK -> dogs.id`) | — | Perro asociado. |
| `name` | `TEXT` | Sí | Texto libre no vacío | — | Nombre de la patología (introducción libre). |
| `description` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Descripción detallada. |
| `status` | `TEXT` | Sí | `active`, `resolved` | `'active'` | Estado actual de la patología. |
| `diagnosed_at` | `TEXT` | No | Fecha ISO (`YYYY-MM-DD`) o `NULL` | `NULL` | Fecha de diagnóstico (vacía si se desconoce). |
| `resolved_at` | `TEXT` | No | Fecha ISO (`YYYY-MM-DD`) o `NULL` | `NULL` | Fecha de resolución, si aplica. |
| `care_notes` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Indicaciones de cuidado o medicación. |
| `registered_by` | `TEXT` | Sí | UUID (`FK -> users.id`) | — | Gestor que registra la patología. |
| `updated_by` | `TEXT` | No | UUID (`FK -> users.id`) o `NULL` | `NULL` | Último gestor que la actualizó. |
| `created_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de creación. |
| `updated_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de última actualización. |

### Claves, restricciones e índices recomendados
- **PK:** `PRIMARY KEY (id)` · **FKs:** `dogs(id)`, `users(id)` (`registered_by`, `updated_by`)
- **CHECK:** `status IN ('active', 'resolved')`, `diagnosed_at IS NULL OR resolved_at IS NULL OR resolved_at >= diagnosed_at`, y `status != 'active' OR resolved_at IS NULL`.
- **Índice:** `INDEX idx_dog_pathologies_dog_status ON dog_pathologies(dog_id, status)`.

### Reglas de negocio
- Las patologías resueltas se conservan (`status = 'resolved'`), nunca se eliminan.
- Solo `Gestor` puede modificar directamente patologías; en Fase 3 los informes de paseo solo comunican incidencias pendientes de validación.
- El filtro de patologías distingue entre patologías activas, ausencia de patologías conocidas y falta de información.

### Ejemplo con datos ficticios

```json
{
  "id": "50000000-0000-4000-8000-000000000001",
  "dog_id": "10000000-0000-4000-8000-000000000001",
  "name": "Leishmaniosis controlada",
  "description": "En seguimiento periódico semestral.",
  "status": "active",
  "diagnosed_at": null,
  "resolved_at": null,
  "care_notes": "Evitar esfuerzos prolongados con calor.",
  "registered_by": "c1b2c3d4-e5f6-4789-a012-000000000099",
  "updated_by": null,
  "created_at": "2026-01-15T10:00:00Z",
  "updated_at": "2026-01-15T10:00:00Z"
}
```

### Decisiones pendientes
- Ninguna en el MVP (`DEC-007` aprobada: estado sanitario calculado dinámicamente desde `dog_pathologies` y `dogs.health_assessed_at`).

---

## 6. Tabla `dog_restrictions`

### Finalidad
Gestiona indicaciones y restricciones individuales de seguridad, salud y comportamiento para el manejo y paseo de cada perro.

### Campos

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Sí | UUID v4 | — | Identificador único de la restricción (PK). |
| `dog_id` | `TEXT` | Sí | UUID (`FK -> dogs.id`) | — | Perro asociado. |
| `restriction_type` | `TEXT` | Sí | `duration`, `intensity`, `terrain`, `equipment`, `handling`, `feeding`, `other` *(propuesta)* | `'other'` | Categoría de la restricción. |
| `title` | `TEXT` | Sí | Texto no vacío | — | Título breve destacado en ficha. |
| `description` | `TEXT` | Sí | Texto no vacío | — | Detalle de la indicación o restricción. |
| `status` | `TEXT` | Sí | `active`, `inactive` | `'active'` | Estado administrativo de la restricción. |
| `valid_from` | `TEXT` | No | Fecha ISO (`YYYY-MM-DD`) o `NULL` | `NULL` | Inicio de vigencia, si aplica. |
| `valid_until` | `TEXT` | No | Fecha ISO (`YYYY-MM-DD`) o `NULL` | `NULL` | Fin de vigencia, si aplica. |
| `deactivated_at` | `TEXT` | No | Fecha y hora ISO 8601 UTC o `NULL` | `NULL` | Fecha de desactivación manual. |
| `deactivation_reason` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Motivo de desactivación. |
| `registered_by` | `TEXT` | Sí | UUID (`FK -> users.id`) | — | Gestor que registra la restricción. |
| `updated_by` | `TEXT` | No | UUID (`FK -> users.id`) o `NULL` | `NULL` | Último gestor que la modificó. |
| `created_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de creación. |
| `updated_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de última actualización. |

### Claves, restricciones e índices recomendados
- **PK:** `PRIMARY KEY (id)` · **FKs:** `dogs(id)`, `users(id)` (`registered_by`, `updated_by`)
- **CHECK:** `status IN ('active', 'inactive')`, `restriction_type IN ('duration', 'intensity', 'terrain', 'equipment', 'handling', 'feeding', 'other')`, y `valid_from IS NULL OR valid_until IS NULL OR valid_until >= valid_from`.
- **Índice:** `INDEX idx_dog_restrictions_dog_status_type ON dog_restrictions(dog_id, status, restriction_type)`.

### Reglas de negocio
- Las restricciones desactivadas (`inactive`) se conservan para histórico.
- Una restricción de equipamiento, duración o manejo no implica prohibición de paseo (`walking_status` gobierna la prohibición).
- Vencer `valid_until` **nunca** reactiva automáticamente `dogs.walking_status`.

### Ejemplo con datos ficticios

```json
{
  "id": "60000000-0000-4000-8000-000000000001",
  "dog_id": "10000000-0000-4000-8000-000000000001",
  "restriction_type": "equipment",
  "title": "Usar doble sujeción",
  "description": "Salir siempre con arnés antitiro y collar con doble mosquetón.",
  "status": "active",
  "valid_from": "2026-01-15",
  "valid_until": null,
  "deactivated_at": null,
  "deactivation_reason": null,
  "registered_by": "c1b2c3d4-e5f6-4789-a012-000000000099",
  "updated_by": null,
  "created_at": "2026-01-15T10:05:00Z",
  "updated_at": "2026-01-15T10:05:00Z"
}
```

### Decisiones pendientes
- Comportamiento exacto al alcanzar `valid_until`: si deja de mostrarse como activa automáticamente por fecha o requiere revisión manual del `Gestor`.

---

## 7. Tabla `kennels`

### Finalidad
Representa las jaulas físicas o grupos de convivencia utilizados para conocer compañeros de jaula y optimizar turnos de paseo en Fase 2.

### Campos

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Sí | UUID v4 | — | Identificador único de la jaula/grupo (PK). |
| `code` | `TEXT` | Sí | Código interno único | — | Código interno de la jaula o grupo de convivencia. |
| `name` | `TEXT` | Sí | Texto no vacío | — | Nombre descriptivo. |
| `description` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Notas de ubicación o grupo. |
| `is_active` | `INTEGER` | Sí | `0`, `1` | `1` | Indica si la jaula/grupo está activa. |
| `created_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de creación. |
| `updated_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de última actualización. |

### Claves, restricciones e índices recomendados
- **PK:** `PRIMARY KEY (id)` · **Unicidad:** `UNIQUE (code)` · **CHECK:** `is_active IN (0, 1)`.
- **Índice:** `INDEX idx_kennels_active ON kennels(is_active)`.

### Reglas de negocio
- No requiere la numeración oficial del CAAD; admite identificadores internos.
- No se elimina ninguna jaula con histórico en `dog_kennel_assignments`.
- No existe filtro específico por jaula en el listado de perros.

### Ejemplo con datos ficticios

```json
{
  "id": "70000000-0000-4000-8000-000000000001",
  "code": "GRP-A01",
  "name": "Patio A - Grupo 1",
  "description": "Grupo de convivencia zona norte",
  "is_active": 1,
  "created_at": "2026-01-01T09:00:00Z",
  "updated_at": "2026-01-01T09:00:00Z"
}
```

### Decisiones pendientes
- Ninguna en el MVP.

---

## 8. Tabla `dog_kennel_assignments`

### Finalidad
Registra las asignaciones actuales e históricas de perros a jaulas o grupos de convivencia (`kennels`), siendo la única fuente de verdad de los compañeros de jaula.

### Campos

| Campo | Tipo | Obligatorio | Valores permitidos / Formato | Por defecto | Descripción |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `id` | `TEXT` | Sí | UUID v4 | — | Identificador único de la asignación (PK). |
| `dog_id` | `TEXT` | Sí | UUID (`FK -> dogs.id`) | — | Perro asignado. |
| `kennel_id` | `TEXT` | Sí | UUID (`FK -> kennels.id`) | — | Jaula o grupo asignado. |
| `assigned_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Inicio de la asignación. |
| `ended_at` | `TEXT` | No | Fecha y hora ISO 8601 UTC o `NULL` | `NULL` | Fin de la asignación (`NULL` si está activa). |
| `assigned_by` | `TEXT` | Sí | UUID (`FK -> users.id`) | — | Gestor que registra la asignación. |
| `notes` | `TEXT` | No | Texto libre o `NULL` | `NULL` | Observaciones. |
| `created_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de creación. |
| `updated_at` | `TEXT` | Sí | Fecha y hora ISO 8601 UTC | — | Fecha de última actualización. |

### Claves, restricciones e índices recomendados
- **PK:** `PRIMARY KEY (id)` · **FKs:** `dogs(id)`, `kennels(id)`, `users(id)`
- **CHECK:** `ended_at IS NULL OR ended_at >= assigned_at`.
- **Índice único parcial:** `CREATE UNIQUE INDEX idx_dog_kennel_one_active ON dog_kennel_assignments(dog_id) WHERE ended_at IS NULL` (solo una asignación activa simultáneamente por perro).
- **Índice:** `INDEX idx_dog_kennel_active_kennel ON dog_kennel_assignments(kennel_id) WHERE ended_at IS NULL` (consulta rápida de compañeros de jaula).

### Reglas de negocio (`DEC-010`)
- Únicamente existen dos situaciones funcionales de convivencia: **vive solo** o **comparte jaula** (no existe estado de convivencia desconocida).
- Al dar de alta un perro o cuando deja de tener compañeros activos presentes en el centro, se considera automáticamente que **vive solo**, sin necesidad de crear jaulas ficticias individuales.
- Los compañeros de jaula se calculan consultando las asignaciones activas (`ended_at IS NULL`) de perros actualmente presentes en el centro con el mismo `kennel_id`.
- Cambiar un perro de jaula cierra la asignación previa (`ended_at`) y crea la nueva en una transacción atómica, con auditoría en `audit_logs`; al salir del centro se finaliza su asignación activa.

### Ejemplo con datos ficticios

```json
{
  "id": "80000000-0000-4000-8000-000000000001",
  "dog_id": "10000000-0000-4000-8000-000000000001",
  "kennel_id": "70000000-0000-4000-8000-000000000001",
  "assigned_at": "2026-01-15T10:00:00Z",
  "ended_at": null,
  "assigned_by": "c1b2c3d4-e5f6-4789-a012-000000000099",
  "notes": null,
  "created_at": "2026-01-15T10:00:00Z",
  "updated_at": "2026-01-15T10:00:00Z"
}
```

### Decisiones pendientes
- Ninguna en el MVP.

---

## 9. Requisitos futuros del calendario automático (Fase 2)

- **Restricciones obligatorias:** socio habilitado en `DOG_WALKING`, cuota vigente o periodo de renovación aplicable, licencia GPP vigente y validada para el CAAD si el perro es GPP, nivel de experiencia compatible (`initial`/`intermediate`/`advanced` según matriz en [data-model-members.md](data-model-members.md)), perro presente en el centro (`dog_stays.is_open = 1`), perro con `walking_status = 'allowed'`, disponibilidad del voluntario y capacidad máxima del turno.
- **Criterios de optimización aprobados:**
  1. **Primera prioridad:** perros que llevan más tiempo sin pasear (`last_walk_status = 'known'` usa la fecha efectiva del último paseo; `never_walked` usa `entry_date` de la estancia actual; `unknown` requiere revisión previa sin inventar fechas).
  2. **Segunda prioridad:** agrupar perros que comparten jaula en el **mismo día y mismo turno** (mañana o tarde) para facilitar la limpieza, sin que nunca prevalezca sobre la primera prioridad ni impida pasear a un perro porque sus compañeros no puedan salir.

---

## 10. Listado de perros, filtros, interfaz y permisos

### Visibilidad, ordenación y filtros
- **Visibilidad:** `Socio` solo ve perros actualmente presentes en el centro; `Gestor` ve perros presentes y perros históricos en un listado separado.
- **Ordenación predeterminada:** fecha de primera entrada al CAAD, de más antigua a más reciente (todas las fechas de entrada son obligatorias, reales o estimadas, y participan en la ordenación; no se ordena por días sin pasear por defecto).
- **Ordenaciones adicionales:** nombre, fecha del último paseo, días sin pasear, fecha de entrada, edad, dificultad y referencia CAAD.
- **Filtros combinables:** nombre o referencia (actual/histórica), GPP/NO GPP, sexo, categoría de edad, tamaño, dificultad, patologías (activas / sin patologías conocidas / sin valorar), disponibilidad para pasear, tiempo sin pasear, tipo de convivencia (`Todos` / `Vive solo` / `Comparte jaula`), prioridad de difusión, disponibilidad multimedia, estado administrativo (según permisos) e informes pendientes (solo `Gestor` en Fase 3). **Sin filtro por jaula.**
- **Interfaz:** *mobile first*, tarjetas en móvil y tabla en ordenador, modo sénior, castellano y catalán, indicador visible de tiempo sin pasear, restricciones destacadas, indicador de patologías y acceso a ficha y galería en Drive.

### Matriz resumida de permisos
- **`Socio`:** consulta perros presentes, ficha general, comportamiento, patologías, restricciones, compañeros de jaula, difusión y multimedia (solo lectura).
- **Paseador habilitado (`DOG_WALKING`):** permisos de `Socio` + confirmar paseos (Fase 2) + enviar informes/fotos/vídeos (Fase 3).
- **Redes sociales (`SOCIAL_MEDIA`):** permisos de `Socio` + actualizar únicamente `last_post_at`, `last_reel_at` y `media_status`.
- **`Gestor`:** gestión completa de fichas, estados, referencias, estancias, GPP, dificultad, autorización, patologías, restricciones, jaulas, difusión, consulta histórica y archivo (sin eliminación definitiva habitual).

---

## 11. Relaciones, integridad referencial y validaciones

### Cardinalidades
- `dogs` `1` → `0..N` `dog_references`, `dog_stays`, `dog_status_history`, `dog_pathologies`, `dog_restrictions`, `dog_kennel_assignments`
- `kennels` `1` → `0..N` `dog_kennel_assignments`
- **Trazabilidad hacia `users`:** `dogs.health_updated_by`, `dog_stays.registered_by`, `dog_status_history.changed_by`, `dog_pathologies.registered_by`/`updated_by`, `dog_restrictions.registered_by`/`updated_by`, `dog_kennel_assignments.assigned_by`.

### Clasificación técnica de validaciones
- **Garantizables por SQLite:** PKs, FKs sin `ON DELETE CASCADE`, `CHECK` de dominios/booleanos/fechas coherentes, `UNIQUE (dog_references.reference)`.
- **Índices únicos parciales:** una sola referencia actual por perro (`is_current = 1`), una sola estancia abierta por perro (`is_open = 1`), una sola asignación de jaula activa por perro (`ended_at IS NULL`).
- **Lógica de backend:** permisos acumulativos por rol/actividad, no solapamiento de estancias/asignaciones con fechas, visibilidad de perros presentes vs. históricos.
- **Operaciones atómicas:** cambio de estado (`dogs` + `dog_status_history`), cambio de jaula (cierre + nueva asignación), apertura/cierre de estancia + actualización de estado, cambio de referencia actual.
- **Campos calculados:** edad (cuando hay `birth_date`), días sin pasear, tiempo de estancia actual/acumulado, número de adopciones/devoluciones, compañeros de jaula activos.

---

## 12. Riesgos en la importación de datos desde Google Sheets

El análisis previo de los Google Sheets ha identificado los siguientes riesgos de calidad de datos:
- Referencias repetidas y referencias numéricas antiguas.
- Nombres duplicados y perros devueltos tras adopción.
- Fechas incorrectas, incompletas o valores de texto en columnas de fecha.
- Categorías de edad no normalizadas y campos vacíos.
- Observaciones extensas, enlaces, comentarios e información relevante codificada únicamente mediante colores de celda.

### Criterios obligatorios de importación
- Utilizar los **Google Sheets originales** o una exportación estructurada a Excel; **nunca usar el PDF** como fuente directa de migración automática.
- No inventar valores ni fechas ausentes.
- No eliminar duplicidades automáticamente sin revisión humana.
