---
description: "Task list for Task CLI — Gestión de Tareas Personales"
---

# Tasks: Task CLI — Gestión de Tareas Personales

**Input**: Design documents from `specs/001-task-cli-core/`
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/commands.md ✅

**Organization**: Phases 1–2 build shared infrastructure. Phases 3–7 implement one user
story each, independently testable after the foundation is complete.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no shared dependencies)
- **[Story]**: Which user story this task belongs to (US1–US5)
- File paths are relative to the repository root

---

## Phase 1: Setup

**Purpose**: Project initialization and TypeScript configuration.

- [x] T001 Initialize npm project — create `package.json` with `name: "task-cli"`, `version: "1.0.0"`, `bin: { "task": "src/index.ts" }`, `dependencies: { commander, better-sqlite3 }`, `devDependencies: { typescript, tsx, @types/better-sqlite3, @types/node }`
- [x] T002 [P] Create `tsconfig.json` — `target: ES2020`, `module: CommonJS`, `strict: true`, `esModuleInterop: true`, `outDir: dist`, `include: ["src/**/*"]`
- [x] T003 [P] Create source directory structure: `src/commands/`, `src/db/`, `src/utils/`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that ALL user story commands depend on.

**⚠️ CRITICAL**: No user story command can function until this phase is complete.

- [x] T004 Implement `src/db/init.ts` — import `better-sqlite3` and `fs`; auto-create `~/.task-cli/` with `fs.mkdirSync(dir, { recursive: true })`; open `~/.task-cli/tasks.db` with `new Database(dbPath)`; run `CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL CHECK(length(trim(title)) > 0), description TEXT, status TEXT NOT NULL DEFAULT 'todo' CHECK(status IN ('todo','in-progress','done')), priority TEXT NOT NULL DEFAULT 'medium' CHECK(priority IN ('high','medium','low')), createdAt TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%S', 'now', 'localtime')))` on startup (stores local time, no 'Z' suffix); export the `db` instance
- [x] T005 Implement `src/db/tasks.ts` — define and export `Status` (`'todo' | 'in-progress' | 'done'`), `Priority` (`'high' | 'medium' | 'low'`), `Task` interface; define `VALID_TRANSITIONS: Record<Status, Status[]>` = `{ todo: ['in-progress'], 'in-progress': ['done', 'todo'], done: ['in-progress'] }`; implement and export: `createTask(title, priority?, description?)` → `Task`; `getAllTasks(filters?: {status?, priority?})` → `Task[]` ordered newest-first; `getTaskById(id)` → `Task | null`; `updateTaskStatus(id, newStatus)` → `string | null` (returns error message if transition invalid, null on success); `updateTask(id, fields: {title?: string, description?: string | null, priority?: Priority})` → `void` — build a dynamic SQL `SET` clause from **only the keys present in `fields`**; a key with value `null` explicitly sets that column to NULL; a key absent from the object leaves the column unchanged (do NOT overwrite columns that were not passed); `deleteTask(id)` → `void` — all using sync `better-sqlite3` API, no async
- [x] T006 [P] Implement `src/utils/errors.ts` — export `exitWithError(message: string): never` that writes `message` to `process.stderr` and calls `process.exit(1)`; no stack trace, no implementation details exposed
- [x] T007 [P] Implement `src/utils/table.ts` — export `printTable(tasks: Task[])`: if empty, print `No tasks found.`; otherwise print a column-padded plain-text table with headers `ID`, `Title`, `Status`, `Priority`, `Created`; truncate `title` at 30 chars with `…`; format `createdAt` (stored as `YYYY-MM-DDTHH:MM:SS` local time) as `YYYY-MM-DD HH:MM` by slicing the stored string directly: `createdAt.slice(0, 16).replace('T', ' ')` — no `Date` object needed, no timezone ambiguity; pad each column with spaces for alignment
- [x] T008 [P] Create command stub files — create `src/commands/add.ts`, `src/commands/list.ts`, `src/commands/status.ts`, `src/commands/update.ts`, `src/commands/delete.ts`; each file imports `Command` from `commander` and exports a named command instance with the correct name, description, arguments, and options as defined in `specs/001-task-cli-core/contracts/commands.md`; action handlers are no-ops (so `--help` works but no logic runs yet)
- [x] T009 Implement `src/index.ts` — first line MUST be `#!/usr/bin/env tsx`; import `Command` from `commander`; import all 5 command exports from `src/commands/`; create root `program` with `.name('task')` and `.version` from package.json; register all 5 subcommands with `program.addCommand(...)`; wrap in `process.on('uncaughtException', err => exitWithError('Unexpected error. Please try again.'))` top-level handler; call `program.parse(process.argv)` (sync — all DB operations and stdin reads use synchronous APIs; `parseAsync` is not needed and would invite unnecessary async patterns)

**Checkpoint**: `npx tsx src/index.ts --help` lists all 5 commands. `npx tsx src/index.ts add --help` shows title argument and `--priority`, `--description` options. `npx tsx src/index.ts list --help` shows `--status` and `--priority` options.

---

## Phase 3: User Story 1 — Crear una tarea (Priority: P1) 🎯 MVP

**Goal**: Users can create tasks with a title, optional priority, and optional description.

**Independent Test**: `task add "Preparar presentación"` → `Task #1 created: "Preparar presentación"`. `task add` with no title → error message + exit code 1.

### Implementation for User Story 1

- [x] T010 [US1] Implement `src/commands/add.ts` — replace stub action with: trim title and call `exitWithError('Title is required')` if empty; call `createTask(title, options.priority, options.description)` from `src/db/tasks.ts`; print `Task #<id> created: "<title>"` to stdout; Commander `.choices()` on `--priority` option enforces valid values automatically (invalid values → Commander error + exit 1)

**Checkpoint**: `task add "Test"` → `Task #1 created: "Test"`. `task add ""` → error, exit 1. `task add "X" --priority invalid` → Commander error listing valid values, exit 1. `task add "X" --priority high --description "desc"` → creates with correct fields.

---

## Phase 4: User Story 2 — Listar tareas (Priority: P1)

**Goal**: Users can view all tasks in a formatted table, filtered by status and/or priority.

**Independent Test**: `task list` shows a column-aligned table with all tasks newest-first. `task list --status todo` shows only todo tasks. No matching tasks → "No tasks found."

### Implementation for User Story 2

- [x] T011 [US2] Implement `src/commands/list.ts` — replace stub action with: call `getAllTasks({ status: options.status, priority: options.priority })` from `src/db/tasks.ts` (pass only defined values, not undefined); call `printTable(tasks)` from `src/utils/table.ts`; Commander `.choices()` on both `--status` and `--priority` enforces valid values

**Checkpoint**: `task list` → full table newest-first. `task list --status todo` → filtered. `task list --status in-progress --priority high` → both filters applied. No matches → `No tasks found.`. Invalid filter value → Commander error, exit 1.

---

## Phase 5: User Story 3 — Cambiar estado (Priority: P2)

**Goal**: Users can move tasks through valid state transitions; invalid transitions are rejected with actionable error messages.

**Independent Test**: `task status 1 in-progress` (from todo) → confirmation. `task status 1 done` (from todo) → error naming allowed transitions. `task status 1 done` (from in-progress) → confirmation. `task status 1 todo` (from done) → error.

### Implementation for User Story 3

- [x] T012 [US3] Implement `src/commands/status.ts` — replace stub action with: parse `id` as integer and call `exitWithError('ID must be a positive integer')` if not a positive integer; call `getTaskById(id)` → `exitWithError('Task #<id> not found')` if null; Commander `.choices()` enforces valid status values; call `updateTaskStatus(id, newStatus)` → if returns an error string, call `exitWithError(errorString)` (the error string from `db/tasks.ts` MUST name the allowed transitions, e.g. `"Cannot transition from 'todo' to 'done'. Allowed from 'todo': in-progress"`); on success print `Task #<id> status updated: <oldStatus> → <newStatus>`

**Checkpoint**: `todo → in-progress` ✅. `in-progress → done` ✅. `in-progress → todo` ✅. `done → in-progress` ✅. `todo → done` → error with allowed transitions. `done → todo` → error with allowed transitions. `task status 999 in-progress` → "Task #999 not found".

---

## Phase 6: User Story 4 — Actualizar una tarea (Priority: P2)

**Goal**: Users can update title, description, or priority of an existing task without changing other fields.

**Independent Test**: `task update 1 --title "New"` changes only the title. `task update 1 --description ""` clears description (sets to null). `task update 1` with no flags → informational warning, exit 0.

### Implementation for User Story 4

- [x] T013 [US4] Implement `src/commands/update.ts` — replace stub action with: parse and validate `id`; check if at least one of `options.title`, `options.description`, `options.priority` was passed (use `options.title !== undefined` etc. to distinguish "not provided" from empty string); if none provided, print `Nothing to update. Specify at least one of: --title, --description, --priority` to stdout and exit 0; validate title is non-empty after trim if provided (`exitWithError('Title cannot be empty')`); convert `options.description === ''` to `null` (clears the field); call `getTaskById(id)` → `exitWithError('Task #<id> not found')` if null; call `updateTask(id, { title?, description?, priority? })`; print `Task #<id> updated.`

**Checkpoint**: `task update 1 --title "New"` → only title changes. `task update 1 --description ""` → description cleared. `task update 1 --priority low --description "text"` → both fields update. `task update 1` → warning, exit 0. `task update 999 --title "X"` → "Task #999 not found", exit 1.

---

## Phase 7: User Story 5 — Eliminar una tarea (Priority: P3)

**Goal**: Users can permanently delete tasks, with a confirmation prompt to prevent accidents.

**Independent Test**: `task delete 1` → prompt → "y" deletes and confirms → "n" cancels. `task delete 1 --force` → deletes directly without prompting.

### Implementation for User Story 5

- [x] T014 [US5] Implement `src/commands/delete.ts` — replace stub action with: parse and validate `id`; call `getTaskById(id)` → `exitWithError('Task #<id> not found')` if null; if `options.force` is true, call `deleteTask(id)` and print `Task #<id> deleted.`, exit 0; without `--force`, prompt `Delete task #<id> "<title>"? (y/N): ` to stdout; read one line of stdin synchronously (use `fs.readSync(0, buf, 0, buf.length, null)` or equivalent); if input is `"y"` or `"Y"` call `deleteTask(id)` and print `Task #<id> deleted.`; otherwise print `Deletion cancelled.` and exit 0

**Checkpoint**: `task delete 1` → prompt shown → "y" → deleted. → "n" or Enter → cancelled, exit 0. `task delete 1 --force` → deleted directly. `task delete 999 --force` → "Task #999 not found", exit 1.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Binary registration and full end-to-end validation.

- [x] T015 [P] Register `task` binary — run `npm link` from repo root; verify `task --version` and `task --help` work from any directory; on Windows Git Bash, confirm shebang is respected
- [x] T016 Run `specs/001-task-cli-core/quickstart.md` validation checklist end-to-end — execute every item in the checklist; confirm golden path (`add → list → status → update → delete`) works; confirm all documented error paths produce correct output on stderr and exit code 1; confirm exit code 0 for all success paths and for "Deletion cancelled"; verify **SC-001**: `task add "X"` completes in under 5 seconds; verify **SC-002**: insert 100 tasks via script and confirm `task list` completes in under 1 second

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 completion — blocks ALL user stories
- **US1 (Phase 3)**: Depends on Phase 2
- **US2 (Phase 4)**: Depends on Phase 2 (requires Phase 3 to have tasks to display, but independently testable by pre-seeding via SQL or T010)
- **US3 (Phase 5)**: Depends on Phase 2 + US1 (needs existing tasks to change status)
- **US4 (Phase 6)**: Depends on Phase 2 + US1 (needs existing tasks to update)
- **US5 (Phase 7)**: Depends on Phase 2 + US1 (needs existing tasks to delete)
- **Polish (Phase 8)**: Depends on all story phases complete

### Within Phase 1

- T001 first; T002 and T003 can run in parallel after T001

### Within Phase 2

- T004 first (db connection needed by T005)
- T005 after T004 (imports `db` from init.ts)
- T006, T007, T008 can all run in parallel (different files, no inter-dependencies)
- T009 last (imports from all command stubs and utils)

### User Story Parallelism

- US1 and US2 can proceed in parallel after Phase 2 (different command files)
- US3, US4, US5 can proceed in parallel after US1 is done (different command files, all need existing tasks)

---

## Parallel Execution Examples

### Phase 2 — after T004 + T005 complete

```
Parallel group A:
  T006 — src/utils/errors.ts
  T007 — src/utils/table.ts
  T008 — src/commands/*.ts stubs
```

### After Phase 2

```
Parallel group B:
  T010 — src/commands/add.ts (US1)
  T011 — src/commands/list.ts (US2)
```

### After US1 completes

```
Parallel group C:
  T012 — src/commands/status.ts (US3)
  T013 — src/commands/update.ts (US4)
  T014 — src/commands/delete.ts (US5)
```

---

## Implementation Strategy

### MVP First (US1 + US2)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational — **checkpoint: `task --help` works**
3. Complete Phase 3: US1 (add) — **checkpoint: `task add` works**
4. Complete Phase 4: US2 (list) — **checkpoint: `task list` works**
5. **STOP and DEMO**: `task add "Buy milk" && task list` → fully working MVP

### Full Delivery

1. Setup + Foundational → Infrastructure
2. US1 → `task add`
3. US2 → `task list` → **MVP shipped**
4. US3 → `task status` → progress tracking
5. US4 → `task update` → correction flow
6. US5 → `task delete` → cleanup flow
7. Polish → binary registered, checklist passes

---

## Notes

- `[P]` tasks operate on different files — no shared file conflicts
- `[Story]` label maps to spec.md user story for full traceability
- `db/tasks.ts` implements all CRUD in Phase 2 even if some functions are only used by later stories — keeps database logic in one place per constitution Principle III
- `updateTaskStatus` in `db/tasks.ts` owns the `VALID_TRANSITIONS` check and returns an error string; the command layer calls `exitWithError` on that string — no business logic in commands/
- `--description ""` must be distinguished from "flag not provided": use `options.description !== undefined` to detect the flag presence before checking if it is empty
- All `commander` `.choices()` declarations handle invalid enum values automatically — no manual validation needed in action handlers for status/priority fields
- Verify each story passes its checkpoint before starting the next
