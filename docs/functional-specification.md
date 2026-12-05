# Especificación funcional y modelo de datos de VoluntaCAAD

Este documento recoge el análisis funcional aprobado, la hoja de ruta por fases, el modelo de datos conceptual del MVP y las decisiones pendientes de **VoluntaCAAD**, la aplicación de gestión de la asociación de voluntariado del **CAAD Penedès**.

---

## 1. Contexto y objetivos del proyecto

La asociación de voluntariado del CAAD Penedès cuenta aproximadamente con **250 voluntarios** y una junta de **6 personas**. Actualmente la operativa se apoya en herramientas dispersas:

- **Google Sheets:** gestión de perros y otra información operativa.
- **Google Forms:** solicitudes e inscripciones.
- **Google Drive:** almacenamiento de fotografías y vídeos.
- **WhatsApp:** comunicaciones.
- **WordPress:** web pública.

### Objetivos

- Centralizar progresivamente la gestión de la asociación.
- Mejorar la calidad, trazabilidad e integridad de la información.
- Reducir la carga administrativa de la junta.
- Facilitar las actividades cotidianas del voluntariado.
- Mantener la simplicidad, mantenibilidad y costes reducidos (desarrollo y mantenimiento inicial por una única persona).

---

## 2. Arquitectura validada y requisitos transversales

### 2.1 Arquitectura tecnológica

- **Frontend:** React, TypeScript y Vite.
- **Backend:** Cloudflare Workers.
- **Base de datos:** Cloudflare D1 (SQLite).
- **Autenticación:** Google OAuth 2.0 / OpenID Connect.
- **Multimedia:** Google Drive.
- **Control de versiones:** GitHub.
- **Entornos independientes:** `DEV`, `PRE` y `PRO` (véase [environments.md](environments.md)).
- **Desarrollo asistido:** Google Antigravity.

### 2.2 Requisitos transversales aprobados

- Diseño *mobile first* e interfaz *responsive*.
- Aplicación bilingüe: **castellano** y **catalán**, con **catalán (`ca`) como idioma predeterminado** y preferencia de idioma por usuario (en usuarios sin sesión puede conservarse en el navegador; sin traducción automática de textos libres en el MVP).
- **Modo sénior** para mejorar la accesibilidad.
- Control de acceso aplicado en el **backend**.
- Auditoría de modificaciones relevantes.
- Conservación del histórico (sin borrados destructivos en la operativa habitual).
- Minimización de datos personales.
- Desarrollo incremental por fases.

---

## 3. Roles de usuario y control de acceso

Existirán **exclusivamente dos roles autenticados** (además del acceso público a la información básica de la web):

### 3.1 `Gestor`

- Gestión de socios.
- Gestión de cuotas y pagos.
- Gestión de actividades de voluntariado y habilitaciones.
- Gestión de licencias GPP.
- Gestión de niveles de experiencia de paseadores.
- Gestión de perros (incluidos perros históricos), patologías, restricciones y grupos de convivencia/jaulas.
- Administración del calendario (en la fase correspondiente).
- Validación de informes y contenido multimedia (en la fase correspondiente).

### 3.2 `Socio`

- Consulta y edición limitada de su propio perfil.
- Consulta de perros **actualmente presentes** en el CAAD.
- Consulta de sus cuotas y actividades.
- Permisos adicionales acumulativos según sus actividades habilitadas.

### 3.3 Reglas de pertenencia y acceso

- **Todos los usuarios deberán ser socios** de la asociación.
- Un `Gestor` también podrá participar en actividades de voluntariado, cumpliendo los mismos requisitos de habilitación que cualquier otro `Socio`.
- No existirá registro libre de cuentas.
- El acceso se realizará exclusivamente mediante una cuenta de Google previamente autorizada.
- La autenticación con Google **no sustituye** la autorización interna de VoluntaCAAD.
- **Protección del último gestor:** no se podrá bloquear, desactivar ni eliminar el rol del último `Gestor` activo.

---

## 4. Actividades de voluntariado

El catálogo inicial será fijo durante el MVP:

| Identificador | Actividad | Requisito de habilitación |
| :--- | :--- | :--- |
| `DOG_WALKING` | Paseador de perros | Formación inicial + primera salida acompañada |
| `CAT_VISITS` | Visitante de gatos | Formación inicial |
| `EVENTS` | Participante en ferias | Autorización del gestor |
| `SOCIAL_MEDIA` | Participante en redes sociales | Autorización del gestor |

### Reglas de habilitación y permisos

- Un socio podrá tener varias actividades habilitadas simultáneamente.
- Un socio sin actividades habilitadas será considerado **socio colaborador**.
- Las actividades tendrán **estados de habilitación independientes**.
- La formación y el acompañamiento **no caducarán automáticamente**; el `Gestor` podrá exigir repetirlos cuando lo considere necesario.
- Los permisos adicionales derivados de las actividades son **acumulativos**.
- Los voluntarios con `SOCIAL_MEDIA` habilitada podrán actualizar fechas de publicaciones, *reels* y disponibilidad de material multimedia de los perros, sin disponer de permisos generales de `Gestor`.

---

## 5. Cuotas y acceso

- Las cuotas corresponden a **años naturales**.
- El importe mínimo es configurable anualmente:
  - **2026:** `15 €`
  - **2027:** `20 €`
- La cuota constituye un importe mínimo; los socios podrán realizar aportaciones económicas adicionales.
- **Método de pago único:** transferencia bancaria.
- **Renovación (socios existentes):** plazo hasta el **31 de enero** de cada año para renovar la cuota.
- **Nuevos socios:** deberán abonar la cuota antes de poder acceder a la plataforma.
- **Impago:** suspende el acceso, pero **no elimina** la información histórica. El pago posterior permitirá recuperar el acceso siempre que no existan otros bloqueos.

---

## 6. Gestión de perros

### 6.1 Catálogo, identificadores e histórico

- Existirá un único catálogo que incluye perros **GPP** y **NO GPP**.
- La clasificación GPP **no se deducirá automáticamente de la raza**.
- Cada perro tendrá un identificador interno permanente y conservará todas sus referencias históricas del CAAD.
- Un perro adoptado y posteriormente devuelto conservará su ficha original y su **histórico de estancias**.
- Los perros se **archivarán**, no se eliminarán definitivamente desde la operativa habitual.
- Visibilidad según rol:
  - `Socio`: solo consulta perros **actualmente presentes** en el centro.
  - `Gestor`: puede consultar también perros **históricos**.

### 6.2 Estado, dificultad, experiencia y convivencia

- Se distinguirá entre el **estado administrativo** del perro y su **autorización para pasear**.
- Se gestionarán patologías, comportamiento, restricciones y compañeros de jaula.
- La convivencia de cada perro tendrá exclusivamente dos situaciones funcionales: **vive solo** o **comparte jaula** (no existe estado de convivencia desconocida).
- Las patologías serán introducidas libremente por los gestores, **sin catálogo cerrado**.
- **Niveles de dificultad del paseo (perro):** `muy fácil`, `fácil`, `moderado`, `difícil`, además del estado `sin valorar`.
- **Niveles de experiencia del paseador (socio):** `inicial`, `intermedio` y `avanzado`, asignados por el `Gestor` de forma independiente a la licencia GPP:
  - `inicial`: perros `muy fácil` y `fácil`.
  - `intermedio`: además, perros `moderado`.
  - `avanzado`: además, perros `difícil`.
- Los perros `sin valorar` no se asignarán automáticamente.

### 6.3 Listados, filtros y multimedia

- **Ordenación predeterminada del listado:** por fecha de primera entrada al CAAD, de más antigua a más reciente (todos los perros deberán disponer obligatoriamente de fecha de entrada, real o estimada).
- Existirán filtros combinables, **sin incluir** un filtro específico por jaula.
- **Regla funcional `RN-02` — Normalización de nombres de perros:**
  - Los nombres de los perros se normalizarán en formato *Title Case* (primera letra de cada palabra o segmento en mayúscula y el resto en minúsculas, conservando acentos, diéresis, barras, guiones, apóstrofos y alias sin traducir ni corregir mediante diccionarios, y limpiando espacios sobrantes).
  - Esta regla se aplicará en el **alta manual**, la **edición de fichas**, las **importaciones masivas** y las **búsquedas sin distinción de mayúsculas y minúsculas**.
  - La identificación interna y relacional de los perros se realizará siempre mediante `UUID` y referencias (`dog_references`), nunca exclusivamente por nombre.
- **Google Drive** será el repositorio multimedia.

---

## 7. Hoja de ruta por fases

### Fase 1: MVP (alcance inicial aprobado)

- Web pública básica.
- Login mediante Google.
- Gestión de socios y cuotas.
- Gestión de actividades y habilitaciones.
- Gestión de licencias GPP.
- Gestión de niveles de experiencia.
- Gestión de perros (altas, fichas, estancias, referencias, archivo).
- Gestión de patologías, restricciones y grupos de convivencia.
- Consulta y edición limitada del perfil del socio.
- Consulta de perros.
- Enlaces a carpetas multimedia existentes en Google Drive.
- Gestión básica de información de difusión (`SOCIAL_MEDIA`).
- Auditoría técnica sin pantalla específica de consulta.

### Fase 1.1: Digitalización de altas y renovaciones *(futura)*

- Solicitudes de nuevos socios.
- Solicitudes de voluntariado.
- Subida/registro de justificantes de transferencias.
- Validación de solicitudes.
- Comunicaciones por correo electrónico.

### Fase 2: Calendario *(futura)*

- Inscripciones semanales y disponibilidad de voluntarios.
- Turnos de mañana y tarde con capacidades máximas.
- Generación automática del calendario y asignación de perros.
- Visitas a gatos (`CAT_VISITS`).
- Cambios y cancelaciones.
- Confirmación obligatoria de paseos realizados (actualiza inmediatamente la fecha del último paseo, sin esperar a la aprobación de un informe).

**Criterios definidos para el futuro calendario automático:**

- **Regla funcional `RN-01` — Un paseo semanal por perro como regla general:**
  - El calendario automático deberá priorizar la asignación de un **primer paseo semanal** a cada perro elegible.
  - No se repetirán perros durante la misma semana simplemente porque resulten más fáciles de asignar.
  - Los segundos paseos semanales solo podrán considerarse cuando todos los perros elegibles hayan recibido una primera asignación y queden plazas compatibles libres.
  - Si existen perros sin asignar por incompatibilidades junto con plazas libres, el escenario deberá identificarse para su posterior validación funcional.
- **Restricciones obligatorias:** presencia física en el centro (representada por una estancia abierta en `dog_stays`), perro autorizado para pasear, voluntario habilitado, cuota vigente o periodo de renovación aplicable, licencia GPP vigente y validada para el CAAD cuando corresponda, experiencia compatible con la dificultad del perro (`walking_difficulty != 'unknown'`; dificultad desconocida no asignable), restricciones aplicables, disponibilidad horaria, capacidad configurable de cada turno y excepciones de calendario por festivos o cierres del centro (por ejemplo, `2026-12-08` sin paseos).
- **Prioridad principal:** priorizar los perros que llevan más tiempo sin pasear (para perros nuevos sin paseos previos se tomará su fecha de entrada al CAAD; los perros con último paseo desconocido reciben **prioridad alta** en la cola de asignación sin requerir revisión previa obligatoria por ese motivo).
- **Prioridad secundaria:** agrupar en el mismo día y turno (mañana o tarde) a los perros que comparten jaula para facilitar la limpieza, sin perjudicar nunca la prioridad principal ni impedir que un perro salga porque no puedan salir sus compañeros.

### Fase 3: Informes y multimedia *(futura)*

- Informes opcionales de paseo, observaciones e incidencias.
- Subida de fotografías y vídeos.
- Revisión por el `Gestor` y aprobación selectiva del material multimedia.
- Incorporación de información aprobada a la ficha del perro.
- Integración automatizada con Google Drive.

### Futuros evolutivos *(backlog a largo plazo)*

- Gestión de formaciones.
- Gestión de ferias.
- Difusión de información.
- Campañas de *crowdfunding*.
- Concursos de motivación.
- Estadísticas y cuadros de mando.
- Administración dinámica del catálogo de actividades.
- Interfaz de consulta y exportación de auditoría.

---

## 8. Modelo de datos conceptual del MVP

Se han validado conceptualmente las siguientes **16 tablas** para el MVP (véase el modelo consolidado en [data-model.md](data-model.md)):

1. `members`
2. `users`
3. `membership_fees`
4. `membership_payments`
5. `volunteer_activities`
6. `member_activities`
7. `gpp_licenses`
8. `dogs`
9. `dog_references`
10. `dog_stays`
11. `dog_status_history`
12. `dog_pathologies`
13. `dog_restrictions`
14. `kennels`
15. `dog_kennel_assignments`
16. `audit_logs`

---

## 9. Decisiones pendientes

Los siguientes puntos permanecen abiertos y deberán definirse antes de su implementación o despliegue:

- Confirmación de la numeración existente de socios.
- Tratamiento de pagos parciales y pagos duplicados.
- Política de conservación y anonimización de datos personales.
- Política de conservación de registros de auditoría (`audit_logs`).
- Estrategia de importación y limpieza de datos reales actuales.
- Configuración definitiva de Google OAuth (credenciales, dominios autorizados y flujo en `DEV`/`PRE`/`PRO`).
- Permisos y esquema de acceso a carpetas de Google Drive.
- Revisión de seguridad `SEC-001` (véase [technical-debt.md](technical-debt.md)).
- Aprovisionamiento remoto de los entornos `PRE` y `PRO` en Cloudflare (véase [environments.md](environments.md)).
