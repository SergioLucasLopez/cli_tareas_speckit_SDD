# Feature Specification: Task CLI — Gestión de Tareas Personales

**Feature Branch**: `001-task-cli-core`
**Created**: 2026-05-05
**Status**: Draft
**Input**: User description: "Construir un CLI llamado 'task-cli' para gestión de tareas personales desde la terminal."

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Crear una tarea (Priority: P1)

Un usuario quiere registrar una tarea pendiente desde la terminal para no olvidarla.
Escribe un título, opcionalmente agrega una descripción y/o prioridad, y el sistema
guarda la tarea con un ID único y estado "todo".

**Why this priority**: Sin la capacidad de crear tareas, el resto del sistema carece de
valor. Es el punto de entrada obligatorio para cualquier flujo de gestión.

**Independent Test**: Ejecutar `task-cli add "Comprar leche"` devuelve confirmación con
el ID asignado. La tarea aparece al listar con estado "todo" y prioridad "medium".

**Acceptance Scenarios**:

1. **Given** que el usuario ejecuta `task-cli add "Preparar presentación"`,
   **When** el comando completa exitosamente,
   **Then** se imprime `Task #1 created: "Preparar presentación"` y la tarea existe
   en almacenamiento con `status=todo`, `priority=medium`.

2. **Given** que el usuario ejecuta `task-cli add "Deploy" --priority high --description "Deploy a producción"`,
   **When** el comando completa,
   **Then** la tarea se guarda con `priority=high` y la descripción indicada.

3. **Given** que el usuario ejecuta `task-cli add` sin título,
   **When** el comando procesa la entrada,
   **Then** se imprime un mensaje de error claro indicando que el título es obligatorio
   y el proceso termina con código de salida 1.

4. **Given** que el usuario especifica `--priority urgente` (valor inválido),
   **When** el comando valida la entrada,
   **Then** se imprime un mensaje de error listando los valores válidos (`high`, `medium`,
   `low`) y el proceso termina con código de salida 1.

---

### User Story 2 — Listar tareas (Priority: P1)

Un usuario quiere ver todas sus tareas en un formato de tabla legible, con la posibilidad
de filtrar por estado o prioridad para enfocarse en lo relevante.

**Why this priority**: Listar es la acción más frecuente en un gestor de tareas; sin
visibilidad sobre las tareas existentes, el resto de operaciones pierde utilidad.

**Independent Test**: Con tareas creadas previamente, `task-cli list` muestra una tabla
con columnas ID, Título, Estado, Prioridad y Fecha de creación, ordenada de más reciente
a más antigua.

**Acceptance Scenarios**:

1. **Given** que existen tres tareas con distintos estados,
   **When** el usuario ejecuta `task-cli list`,
   **Then** se imprime una tabla con todas las tareas ordenadas de más reciente a más
   antigua, mostrando ID, Título, Estado, Prioridad y Fecha de creación.

2. **Given** que existen tareas con distintos estados,
   **When** el usuario ejecuta `task-cli list --status todo`,
   **Then** sólo se muestran las tareas con `status=todo`.

3. **Given** que existen tareas con distintas prioridades,
   **When** el usuario ejecuta `task-cli list --priority high`,
   **Then** sólo se muestran las tareas con `priority=high`.

4. **Given** que se combinan filtros con `task-cli list --status in-progress --priority high`,
   **When** el comando procesa la solicitud,
   **Then** se muestran sólo las tareas que cumplen ambas condiciones.

5. **Given** que no existen tareas que coincidan con el filtro aplicado,
   **When** el comando completa,
   **Then** se imprime un mensaje informativo (`No tasks found`) en lugar de una tabla vacía.

---

### User Story 3 — Cambiar estado de una tarea (Priority: P2)

Un usuario quiere actualizar el progreso de una tarea moviéndola entre estados conforme
avanza o retrocede en su trabajo.

**Why this priority**: Es la operación de actualización central; sin ella el sistema
no refleja el progreso real del usuario.

**Independent Test**: Con una tarea en estado "todo", ejecutar `task-cli status 1 in-progress`
cambia su estado y se confirma al listar.

**Acceptance Scenarios**:

1. **Given** una tarea con `status=todo`,
   **When** el usuario ejecuta `task-cli status 1 in-progress`,
   **Then** el estado cambia a `in-progress` y se imprime confirmación.

2. **Given** una tarea con `status=in-progress`,
   **When** el usuario ejecuta `task-cli status 1 done`,
   **Then** el estado cambia a `done` y se imprime confirmación.

3. **Given** una tarea con `status=in-progress`,
   **When** el usuario ejecuta `task-cli status 1 todo`,
   **Then** el estado vuelve a `todo` (devolver al backlog) y se imprime confirmación.

4. **Given** una tarea con `status=done`,
   **When** el usuario ejecuta `task-cli status 1 in-progress`,
   **Then** el estado cambia a `in-progress` (reactivación) y se imprime confirmación.

5. **Given** una tarea con `status=todo`,
   **When** el usuario ejecuta `task-cli status 1 done`,
   **Then** se imprime un error indicando que la transición `todo → done` no es válida
   y el proceso termina con código de salida 1.

6. **Given** una tarea con `status=done`,
   **When** el usuario ejecuta `task-cli status 1 todo`,
   **Then** se imprime un error indicando que la transición `done → todo` no es válida
   y el proceso termina con código de salida 1.

7. **Given** un ID que no existe,
   **When** el usuario ejecuta `task-cli status 999 in-progress`,
   **Then** se imprime un error `Task #999 not found` y el proceso termina con código 1.

---

### User Story 4 — Actualizar una tarea (Priority: P2)

Un usuario quiere corregir o enriquecer los datos de una tarea ya creada (título,
descripción o prioridad) sin necesidad de eliminarla y volver a crearla.

**Why this priority**: Las tareas evolucionan; la actualización evita el trabajo
duplicado de borrar y recrear.

**Independent Test**: Ejecutar `task-cli update 1 --title "Nuevo título"` cambia sólo
el título de la tarea 1, sin alterar los demás campos.

**Acceptance Scenarios**:

1. **Given** una tarea con id 1 y título "Tarea original",
   **When** el usuario ejecuta `task-cli update 1 --title "Tarea actualizada"`,
   **Then** el título cambia y los demás campos permanecen inalterados.

2. **Given** una tarea existente,
   **When** el usuario ejecuta `task-cli update 1 --priority low --description "Nueva descripción"`,
   **Then** prioridad y descripción se actualizan simultáneamente.

3. **Given** una tarea con descripción existente,
   **When** el usuario ejecuta `task-cli update 1 --description ""`,
   **Then** la descripción se borra (queda nula) y los demás campos permanecen inalterados.

3. **Given** que el usuario ejecuta `task-cli update 1` sin ningún flag de actualización,
   **When** el comando procesa la entrada,
   **Then** se imprime un aviso indicando que no se especificó ningún campo a actualizar.

4. **Given** un ID que no existe,
   **When** el usuario ejecuta `task-cli update 999 --title "X"`,
   **Then** se imprime `Task #999 not found` y el proceso termina con código 1.

---

### User Story 5 — Eliminar una tarea (Priority: P3)

Un usuario quiere eliminar permanentemente una tarea que ya no es relevante, con una
confirmación de seguridad para evitar borrados accidentales.

**Why this priority**: Eliminación es necesaria para mantener la lista limpia, pero
tiene menor urgencia que crear, listar y actualizar.

**Independent Test**: Ejecutar `task-cli delete 1` solicita confirmación; al confirmar
con "y", la tarea desaparece del listado. Con `--force`, se elimina directamente sin
preguntar.

**Acceptance Scenarios**:

1. **Given** una tarea con id 1,
   **When** el usuario ejecuta `task-cli delete 1` y confirma con "y",
   **Then** la tarea se elimina y se imprime `Task #1 deleted`.

2. **Given** una tarea con id 1,
   **When** el usuario ejecuta `task-cli delete 1` y responde "n",
   **Then** la tarea no se elimina y se imprime `Deletion cancelled`.

3. **Given** una tarea con id 1,
   **When** el usuario ejecuta `task-cli delete 1 --force`,
   **Then** la tarea se elimina directamente sin solicitar confirmación.

4. **Given** un ID que no existe,
   **When** el usuario ejecuta `task-cli delete 999 --force`,
   **Then** se imprime `Task #999 not found` y el proceso termina con código 1.

---

### Edge Cases

- ¿Qué pasa si la base de datos aún no existe al ejecutar el primer comando?
  → El sistema la crea automáticamente en `~/.task-cli/tasks.db`.
- ¿Qué pasa si el directorio `~/.task-cli/` no existe?
  → El sistema lo crea automáticamente antes de abrir la base de datos.
- ¿Qué pasa si se pasa un ID no numérico (e.g., `task-cli delete abc`)?
  → Se imprime un error indicando que el ID debe ser un número entero positivo.
- ¿Qué pasa si la tabla de la base de datos está corrupta?
  → Se imprime un error claro e informativo; el stack trace nunca se expone al usuario.
- ¿Qué pasa si el título está vacío o es solo espacios en blanco?
  → Se rechaza con un mensaje de error indicando que el título no puede estar vacío.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema DEBE crear tareas con un título obligatorio, ID autoincremental,
  estado inicial `todo` y prioridad `medium` por defecto.
- **FR-002**: El sistema DEBE aceptar los campos opcionales `--description` y `--priority`
  al crear una tarea.
- **FR-003**: Los valores válidos de prioridad son exclusivamente: `high`, `medium`, `low`.
- **FR-004**: Los valores válidos de estado son exclusivamente: `todo`, `in-progress`, `done`.
- **FR-005**: El sistema DEBE listar tareas en formato tabla con columnas: ID, Título,
  Estado, Prioridad, Fecha de creación; ordenadas de más reciente a más antigua por defecto.
  La columna Fecha de creación DEBE mostrarse en formato `YYYY-MM-DD HH:MM` (hora local).
- **FR-006**: El sistema DEBE permitir filtrar el listado por `--status` y/o `--priority`.
- **FR-007**: El sistema DEBE hacer cumplir las siguientes transiciones de estado válidas
  (todas las demás son inválidas): `todo → in-progress`, `in-progress → done`,
  `in-progress → todo`, `done → in-progress`.
- **FR-008**: El sistema DEBE rechazar con mensaje de error descriptivo las transiciones
  inválidas, incluyendo: `todo → done` y `done → todo`. El mensaje DEBE indicar
  qué transiciones sí están permitidas desde el estado actual.
- **FR-009**: El sistema DEBE permitir actualizar título, descripción y/o prioridad de
  una tarea existente por ID, sin alterar campos no indicados. Pasar `--description ""`
  (string vacío) DEBE borrar la descripción existente (establecerla como nula).
- **FR-010**: El sistema DEBE solicitar confirmación interactiva antes de eliminar una
  tarea, a menos que se provea el flag `--force`.
- **FR-011**: El sistema DEBE crear automáticamente el directorio `~/.task-cli/` y la
  base de datos `tasks.db` en la primera ejecución.
- **FR-012**: El sistema DEBE terminar con código de salida `0` en operaciones exitosas
  y `1` en cualquier error.
- **FR-013**: El sistema NUNCA DEBE exponer stack traces al usuario; todos los errores
  deben mostrarse como mensajes claros y accionables.

### Key Entities *(include if feature involves data)*

- **Task**: Representa una tarea personal.
  - `id`: entero autoincremental, clave primaria.
  - `title`: texto no vacío, obligatorio.
  - `description`: texto opcional, puede ser nulo.
  - `status`: enum (`todo`, `in-progress`, `done`), no nulo.
  - `priority`: enum (`high`, `medium`, `low`), no nulo, default `medium`.
  - `createdAt`: marca de tiempo de creación, asignada automáticamente.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un usuario puede registrar una nueva tarea en menos de 5 segundos desde
  la terminal, incluyendo confirmación visual del resultado.
- **SC-002**: El listado de hasta 100 tareas se presenta en menos de 1 segundo en
  condiciones normales de uso.
- **SC-003**: El 100% de las transiciones de estado inválidas son rechazadas con un
  mensaje que explica qué transiciones sí son permitidas.
- **SC-004**: Ningún mensaje de error expuesto al usuario contiene stack traces ni
  referencias internas de código.
- **SC-005**: El sistema inicializa su almacenamiento automáticamente sin requerir
  ningún paso de configuración manual por parte del usuario.
- **SC-006**: Cada comando devuelve un código de salida que permite su uso en scripts
  de shell (`0` éxito, `1` error).

## Assumptions

- El CLI es de uso personal y monousuario; no se contempla acceso concurrente
  desde múltiples procesos simultáneos.
- El entorno objetivo es cualquier terminal que soporte Node.js LTS (macOS, Linux,
  Windows con terminal compatible).
- La persistencia es local; no se requiere conectividad de red.
- El ID de una tarea nunca se reutiliza, incluso si la tarea original fue eliminada.
- La fecha de creación se almacena en hora local del sistema en formato ISO 8601 sin sufijo de zona horaria (`YYYY-MM-DDTHH:MM:SS`), y se muestra como `YYYY-MM-DD HH:MM`.
- No habrá sistema de usuarios, autenticación, sincronización externa, fechas de
  vencimiento, subtareas, tags ni interfaz web/API REST en esta versión.

## Clarifications

### Session 2026-05-05

- Q: ¿Cuáles son las transiciones válidas desde `done`? → A: Solo `done → in-progress` (reactivación). `done → todo` es inválida. *(Corregido 2026-05-07: la respuesta original era incorrecta.)*
- Q: ¿En qué formato se muestra la fecha en la tabla del listado? → A: `YYYY-MM-DD HH:MM` (hora local del sistema).
- Q: ¿Puede el usuario borrar una descripción existente con `update`? → A: Sí. `--description ""` (string vacío) borra la descripción, dejándola nula.
