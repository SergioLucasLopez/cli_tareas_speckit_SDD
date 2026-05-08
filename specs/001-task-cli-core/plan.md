# Implementation Plan: Task CLI — Gestión de Tareas Personales

**Branch**: `001-task-cli-core` | **Date**: 2026-05-07 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-task-cli-core/spec.md`

## Summary

Build a personal task management CLI called `task-cli`, invocable as `task` from the
terminal. Tasks are persisted in a local SQLite database at `~/.task-cli/tasks.db` using
`better-sqlite3`. Five commands cover the full task lifecycle: `add`, `list`, `status`,
`update`, `delete`. Commander.js handles argument parsing. The codebase follows a flat
three-directory structure (`commands/`, `db/`, `utils/`) inside `src/`, with `tsx` as
the direct TypeScript executor.

## Technical Context

**Language/Version**: TypeScript with Node.js LTS (v20+), strict mode enabled
**Primary Dependencies**: Commander.js (CLI), better-sqlite3 (DB), tsx (execution),
  @types/better-sqlite3, @types/node
**Storage**: SQLite via `better-sqlite3` at `~/.task-cli/tasks.db`; auto-created on
  first run
**Testing**: Not in scope for this feature; manual CLI testing required per constitution
**Target Platform**: Cross-platform terminal — macOS, Linux, Windows (Git Bash / WSL)
**Project Type**: CLI tool
**Performance Goals**: `list` ≤100 tasks in <1s; all other commands in <500ms
**Constraints**: Local storage only; no network; single-user; monousuario by design
**Scale/Scope**: Personal use; ~100 tasks; single process at a time

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-checked after Phase 1 design.*

| Principle | Requirement | Status |
|---|---|---|
| I. Language & Runtime | TypeScript + Node.js LTS, tsx, strict mode | ✅ Pass |
| II. Database | `better-sqlite3` only, all SQL in `db/`, sync API | ✅ Pass |
| III. Project Structure | Flat: `commands/`, `db/`, `utils/` — no extra layers | ✅ Pass |
| IV. Code Style | Functional, no classes, `camelCase`/`PascalCase` | ✅ Pass |
| V. CLI Framework | Commander.js only, no `process.argv` parsing | ✅ Pass |
| VI. Error Handling | No stack traces, actionable messages, exit 0/1 | ✅ Pass |

**Gate result: PASS — all principles satisfied, no violations to justify.**

*Post-Phase 1 re-check: Design is fully compliant; no new violations introduced.*

## Project Structure

### Documentation (this feature)

```text
specs/001-task-cli-core/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/
│   └── commands.md      # Phase 1 output — CLI command contracts
└── tasks.md             # Phase 2 output (/speckit-tasks — not created here)
```

### Source Code (repository root)

```text
src/
├── commands/
│   ├── add.ts           # task add <title> [--priority] [--description]
│   ├── list.ts          # task list [--status] [--priority]
│   ├── status.ts        # task status <id> <newStatus>
│   ├── update.ts        # task update <id> [--title] [--description] [--priority]
│   └── delete.ts        # task delete <id> [--force]
├── db/
│   ├── init.ts          # DB connection, directory auto-creation, schema bootstrap
│   └── tasks.ts         # All task CRUD functions (pure, no side effects beyond DB)
└── utils/
    ├── table.ts          # Manual column-padded table formatter for list output
    └── errors.ts         # exitWithError(msg) — prints message, exits with code 1
index.ts                  # Commander entry point; registers all 5 commands
package.json
tsconfig.json
```

**Structure Decision**: Single flat project per constitution Principle III. Import
direction is strictly one-way: `commands/` → `db/` and `utils/`. The `db/` and
`utils/` modules are pure — they neither import from `commands/` nor call `process.exit`.

## Complexity Tracking

> No violations — structure is fully compliant with the constitution.
> This table is intentionally empty.
