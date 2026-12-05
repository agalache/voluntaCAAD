# Datos ficticios de desarrollo (DEV) de VoluntaCAAD

Este documento describe los conjuntos de datos ficticios de **VoluntaCAAD**, reservados **exclusivamente para el entorno de desarrollo local (`DEV`)** y pruebas automatizadas.

> **Advertencia de seguridad:** Estos datos no deben cargarse jamás en `PRE` ni en `PRO`. Todas las cuentas tienen `google_sub = NULL` y **no permiten** iniciar sesión real ni omitir la autenticación Google OAuth cuando se implemente.

---

## 1. Organización y separación de archivos

- `backend/migrations/` — Migraciones estructurales (`0001`–`0005`).
- `backend/seeds/initial_configuration.sql` — Datos reales iniciales de configuración (4 actividades y cuotas `2026`/`2027`).
- `backend/seeds/dev/001_demo_members.sql` — **20 perfiles ficticios** iniciales (`M01`–`M20`) de socios, usuarios, pagos, actividades y licencias GPP.
- `backend/seeds/dev/003_demo_members_extended.sql` — Seed complementario con **60 perfiles ficticios** adicionales (`M21`–`M80`), alcanzando **80 socios**, **80 usuarios**, **82 pagos**, **98 asignaciones de actividades** y **35 licencias GPP**.
- `local-data/seeds/002_demo_dogs.sql` *(excluido de Git en `local-data/`)* — Seed local ampliado con **125 perros** (**115** presentes con estancia abierta: `80 GPP` + `35 NO GPP`; **10** históricos o fuera del centro con estancia cerrada), referencias, `126` estancias (incluyendo reingreso documentado), historial de estados, patologías, restricciones y **17 grupos de convivencia** (`kennels`).

### Orden de ejecución, carga local y dependencias
1. Migraciones `0001`–`0005` aplicadas en `voluntacaad-dev` (`--local`, estado en `backend/.wrangler/state/`).
2. `backend/seeds/initial_configuration.sql` (6 registros de configuración inicial).
3. `backend/seeds/dev/001_demo_members.sql` (`M01`–`M20`).
4. `backend/seeds/dev/003_demo_members_extended.sql` (`M21`–`M80`, depende de `001_demo_members.sql`).
5. `local-data/seeds/002_demo_dogs.sql` *(solo en `DEV` local privado; depende de `M01` como usuario registrador)*.

### Comandos reutilizables de gestión demo (`DEV` local)

Desde la raíz del proyecto (`scripts/db-demo.mjs` y `scripts/lib/demo-manager.mjs`):

- `npm run db:demo:status` — Solo lectura. Muestra entorno, ruta persistente, migraciones, conteos por tabla, registros demo vs. ajenos, colisiones, estado del manifiesto y clasificación (`A` sin demo, `B` completa, `C` parcial, `D` con datos adicionales, `E` incompatible/ambigua).
- `npm run db:demo:load` *(soporta `--dry-run` y requiere `--confirm` o confirmación interactiva)* — Valida migraciones, configuración inicial, los 3 seeds (`001`, `003`, `002`) y ausencia de colisiones; crea copia de seguridad en `local-data/backups/` antes de cargar. Si falta `local-data/seeds/002_demo_dogs.sql`, informa y aborta sin carga parcial.
- `npm run db:demo:clean` *(por defecto en modo `dry-run` / previsualización; requiere `--execute --confirm` para ejecutar)* — Elimina exclusivamente los identificadores exactos del manifiesto en orden seguro de claves foráneas (`dog_kennel_assignments` -> ... -> `members`), conservando `membership_fees`, `volunteer_activities`, `audit_logs` y cualquier registro ajeno. Si detecta dependencias externas o auditoría sobre registros demo, aborta sin borrar nada.

### Protección de entornos, restauración y uso sin Excel original

- **Bloqueo estricto de entornos:** los tres comandos validan `backend/wrangler.jsonc` (`voluntacaad-dev`, binding `DB`) y rechazan `--remote`, `--env`, `staging`, `production` o parámetros de destino arbitrarios.
- **Restauración segura desde respaldo:** detener cualquier proceso local (`wrangler dev`, DB Browser), conservar copia del estado actual, reemplazar íntegramente `backend/.wrangler/state/v3/d1/miniflare-D1DatabaseObject/` con la carpeta respaldada (incluyendo `.sqlite`, `.sqlite-wal` y `.sqlite-shm`, sin mezclar WAL antiguos) y verificar `db:demo:status`.
- **Desarrollador sin acceso al Excel original:** puede ejecutar `npm test` (totalmente independiente de `local-data/`), trabajar con los 80 socios ficticios (`001` + `003`) y cargar sus propios datos sintéticos de perros o pruebas aisladas sin requerir `local-data/caad-dogs-source.xlsx` ni `local-data/seeds/002_demo_dogs.sql`.
  - **Protección frente a colisiones (para tarea `4.11.4`):** `ON CONFLICT(id) DO NOTHING` garantiza idempotencia pero no detecta si ya existe un registro ajeno con el mismo UUID reservado (`33333333-...`), ni se debe usar nunca `INSERT OR REPLACE`. El procedimiento de carga previo en `4.11.4` deberá verificar la ausencia de registros ajenos en el rango reservado y colisiones de `reference` antes de ejecutar el seed.

---

## 2. Entorno autorizado y fecha de referencia

- **Entorno autorizado:** exclusivamente `DEV` local (`voluntacaad-dev`). La protección automatizada de carga frente a entornos incorrectos se implementará en las tareas `4.11.4` y `4.11.5`.
- **Fecha de referencia fija:** `2026-12-05` (año base `2026`). Las vigencias de licencias GPP y situación de cuotas simulan la fotografía administrativa en dicha fecha.

---

## 3. Inventario de identificadores reservados y estrategia de limpieza

Para permitir una limpieza selectiva sin depender del nombre o el correo:

- **Rango reservado de `membership_number`:** `90001` a `90080` (`M01`–`M20` en `001_demo_members.sql` y `M21`–`M80` en `003_demo_members_extended.sql`).
- **Prefijo UUID fijo de registros demo:**
  - `members`: `22222222-0001-4000-8000-000000000001` .. `000000000080`
  - `users`: `22222222-0002-4000-8000-000000000001` .. `000000000080`
  - `membership_payments`: `22222222-0003-4000-8000-000000000001` .. `000000000082`
  - `member_activities`: `22222222-0004-4000-8000-000000000001` .. `000000000098`
  - `gpp_licenses`: `22222222-0005-4000-8000-000000000001` .. `000000000035`
- **Estrategia de limpieza posterior:** eliminar por prefijo UUID reservado (`22222222-%` para socios y `33333333-%` para perros) en orden inverso de dependencias referenciales, sin afectar a `initial_configuration.sql` ni a posibles registros reales.
- **Idempotencia:** `ON CONFLICT(id) DO NOTHING` únicamente sobre la clave primaria `id`, de modo que una colisión inesperada con registros ajenos por `membership_number` o `email` produzca un error explícito.

---

## 4. Inventario de los 20 perfiles ficticios (`M01`–`M20`)

| Código | `membership_number` | Rol (`users`) | Estado socio / usuario | Idioma / Sénior | Cuota 2026 / Pagos | Actividades y experiencia | Licencia GPP |
| :--- | :---: | :--- | :--- | :---: | :--- | :--- | :--- |
| `M01` | `90001` | `manager` | `active` / `active` | `ca` / `0` | Exacta 2026 + anticipada 2027 | Ninguna | — |
| `M02` | `90002` | `manager` | `active` / `active` | `es` / `0` | Exacta 2026 | Ninguna | — |
| `M03` | `90003` | `manager` | `active` / `active` | `ca` / `0` | 2026 + donación (`50 €`) | `DOG_WALKING` (`enabled`, `advanced`) | — |
| `M04` | `90004` | `member` | `active` / `active` | `ca` / `1` | Exacta 2026 *(hist. incompleto)* | Ninguna (colaborador) | — |
| `M05` | `90005` | `member` | `active` / `active` | `es` / `0` | Exacta 2026 | `DOG_WALKING` (`enabled`, `initial`) | — |
| `M06` | `90006` | `member` | `active` / `active` | `ca` / `0` | Exacta 2026 | `DOG_WALKING` (`enabled`, `intermediate`) | — |
| `M07` | `90007` | `member` | `active` / `active` | `ca` / `1` | 2026 + donación (`30 €`) | `DOG_WALKING` (`enabled`, `advanced`) | `valid` sin `caad_authorized` |
| `M08` | `90008` | `member` | `active` / `active` | `es` / `0` | Exacta 2026 | `DOG_WALKING` (`enabled`, `advanced`) | Vigente (`2030`) + histórica `revoked` |
| `M09` | `90009` | `member` | `active` / `active` | `ca` / `0` | Exacta 2026 | `DOG_WALKING` (`enabled`, `advanced`) | Caducada (`2026-01-10`, `valid`) |
| `M10` | `90010` | `member` | `active` / `active` | `es` / `0` | Exacta 2026 | `DOG_WALKING` (`enabled`, `intermediate`) | `pending` |
| `M11` | `90011` | `member` | `active` / `active` | `ca` / `0` | Exacta 2026 | `DOG_WALKING` (`pending_training`) | — |
| `M12` | `90012` | `member` | `active` / `active` | `es` / `1` | Exacta 2026 | `DOG_WALKING` (`pending_accompaniment`) | — |
| `M13` | `90013` | `member` | `active` / `active` | `ca` / `0` | Exacta 2026 | `CAT_VISITS` (`enabled`) | — |
| `M14` | `90014` | `member` | `active` / `active` | `es` / `0` | Exacta 2026 *(hist. incompleto)* | `CAT_VISITS` (`pending_training`) | — |
| `M15` | `90015` | `member` | `active` / `active` | `ca` / `1` | Exacta 2026 | `EVENTS` (`enabled`) | — |
| `M16` | `90016` | `member` | `active` / `active` | `es` / `0` | Exacta 2026 | `SOCIAL_MEDIA` (`enabled`) | — |
| `M17` | `90017` | `member` | `active` / `active` | `ca` / `0` | Exacta 2026 | Las 4 actividades (`enabled`, `advanced`) | — |
| `M18` | `90018` | `member` | `active` / `active` | `es` / `0` | Sin pago confirmado (`pending`) | `DOG_WALKING` (`enabled`, `intermediate`) | — |
| `M19` | `90019` | `member` | `active` / `blocked` | `ca` / `0` | Exacta 2026 + 1 `cancelled` | `DOG_WALKING` (`enabled`, `advanced`) | — |
| `M20` | `90020` | `member` | `inactive` / `disabled` | `es` / `1` | Exacta 2026 (histórico) | `DOG_WALKING` (`ended`, hist. conservado) | — |

---

## 5. Restricciones de seguridad, pruebas y escenarios pendientes

- **Sin datos personales reales:** `identity_document` y `phone` son `NULL` en los 20 perfiles; correos bajo `@example.com`; `google_sub = NULL`; referencias bancarias y licencias prefijadas con `DEMO-`.
- **Pruebas automatizadas:** [tests/demo-members.test.ts](file:///Users/alesklar/Sites/voluntaCAAD/tests/demo-members.test.ts) valida en `node:sqlite` en memoria los 20 perfiles, pagos, licencias GPP respecto a `2026-12-05`, preferencias, idempotencia, detección de colisiones y escenarios aislados adicionales (socio sin cuenta, cuenta `pending`, actividad `suspended` y `pending_approval`).
- **Ampliación `M21`–`M80` (`003_demo_members_extended.sql`) y pruebas:**
  - **Distribución de los 60 nuevos perfiles (`role = 'member'`, `status = 'active'`, cuota 2026 confirmada):**
    - `M21`–`M30` (10): paseadores `initial` sin GPP.
    - `M31`–`M40` (10): paseadores `intermediate` sin GPP.
    - `M41`–`M45` (5): paseadores `advanced` sin GPP.
    - `M46`–`M53` (8): paseadores `initial` con licencia GPP válida y `caad_authorized = 1`.
    - `M54`–`M65` (12): paseadores `intermediate` con licencia GPP válida y `caad_authorized = 1`.
    - `M66`–`M75` (10): paseadores `advanced` con licencia GPP válida y `caad_authorized = 1`.
    - `M76`–`M80` (5): visitantes de gatos (`CAT_VISITS` habilitado).
  - **Actividades complementarias en `M21`–`M80`:** `8` paseadores con `CAT_VISITS`, `6` con `EVENTS` y `4` con `SOCIAL_MEDIA` (total `98` asignaciones en `member_activities`).
  - **Licencias GPP totales:** `35` registros (`5` originales con escenarios negativos conservados en `M07`–`M10` + `30` nuevas válidas y autorizadas en `M46`–`M75` con caducidades entre `2027` y `2031`). Total de paseadores efectivamente habilitados para GPP a `2026-12-05`: **`31`** (`M08` + `M46`–`M75`).
  - **Pagos totales:** `82` registros (`22` originales + `60` nuevos confirmados de 2026 mediante `bank_transfer`, incluyendo donaciones ficticias).
  - **Disponibilidad real vs. volumen de socios:** **80 socios no implican 80 voluntarios disponibles cada semana**; la disponibilidad efectiva se determinará mediante las futuras inscripciones semanales del calendario y no debe codificarse una capacidad semanal fija de 93 paseos.
  - **Pruebas automatizadas:** [tests/demo-members.test.ts](file:///Users/alesklar/Sites/voluntaCAAD/tests/demo-members.test.ts) y [tests/demo-members-extended.test.ts](file:///Users/alesklar/Sites/voluntaCAAD/tests/demo-members-extended.test.ts) validan los `80` perfiles, integridad, idempotencia y escenarios negativos conservados.
- **Observaciones previas para la carga segura en D1 (`4.11.4`):**
  1. Las fechas pasadas del Excel de perros no pueden calificarse automáticamente como paseos realizados confirmados.
  2. Las `101` autorizaciones de paseo inferidas por ausencia de prohibiciones son hipótesis de `DEV`, no autorizaciones reales confirmadas.
  3. La numeración reservada `90001`–`90080` no debe condicionar la futura generación de números reales de socio.
  4. Es necesario comprobar la identidad de los registros preexistentes (rango UUID y referencias) antes de ejecutar los seeds persistentes (`ON CONFLICT(id) DO NOTHING` no detecta por sí solo colisiones de identidad).

---

## 6. Estrategia de datos de perros y pruebas del calendario en DEV *(sin datos reales sensibles)*

- **Nuevo alcance del conjunto de prueba:** se abandona la muestra reducida de 25 perros para utilizar el catálogo completo de perros presentes identificados y validados en el centro, junto con todos sus grupos de convivencia confirmados y **10 registros históricos / externos**.
- **Separación estricta entre datos normalizados y datos simulados:**
  - Los ficheros normalizados procedentes del libro origen se mantienen exclusivamente en `local-data/normalized/` (excluido de Git), sin incorporar nombres, referencias, patologías ni enlaces reales a la documentación versionable.
  - Las fechas de último paseo u otros ajustes sintéticos necesarios para probar escenarios del calendario en `DEV` se almacenan por separado (`demo-overrides.json`), sin alterar ni atribuir valores simulados a los datos originales.
- **Estrategia de pruebas del futuro calendario automático (`RN-01`):**
  - El conjunto de `DEV` permitirá validar la regla de **un paseo semanal por perro como regla general**, priorización por antigüedad del último paseo y agrupación de compañeros de jaula.
  - Se contemplan escenarios sintéticos complementarios para probar: más perros elegibles que plazas, igual número que plazas, menos elegibles que plazas, escasez de paseadores GPP o avanzados, restricciones sanitarias y grupos de convivencia con distintas necesidades de paseo.
