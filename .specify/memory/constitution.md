<!--
SYNC IMPACT REPORT
Version change: (none) → 1.0.0
Modified principles: n/a (initial ratification)
Added sections:
  - Core Principles (6 principles: Language & Runtime, Database, Project Structure,
    Code Style, CLI Framework, Error Handling)
  - Technology Stack
  - Development Workflow
  - Governance
Removed sections: none (initial ratification)
Templates reviewed:
  ✅ .specify/templates/plan-template.md — Constitution Check section is dynamic; no update required
  ✅ .specify/templates/spec-template.md — no constitution-specific sections; no update required
  ✅ .specify/templates/tasks-template.md — task categories align with flat structure; no update required
Deferred items: none
-->

# Task CLI Constitution

## Core Principles

### I. Language & Runtime

TypeScript with Node.js (LTS) is the ONLY permitted language and runtime.

- All source files MUST be `.ts`; no plain JavaScript in `src/`.
- Execution during development MUST use `tsx` (or equivalent direct-execution tool) —
  no separate compile step required.
- TypeScript strict mode MUST be enabled in `tsconfig.json`.
- Raw `.ts` files MUST NOT be run via `node` directly.

### II. Database

SQLite via `better-sqlite3` is the ONLY permitted persistence mechanism.

- The database file MUST reside at `~/.task-cli/tasks.db` and MUST be created
  automatically on first run if absent.
- All SQL MUST be encapsulated within the `db/` directory; ad-hoc queries scattered
  across other modules are PROHIBITED.
- The synchronous `better-sqlite3` API MUST be used; async wrappers are PROHIBITED.

### III. Project Structure

The project MUST maintain a simple, flat structure organized by functionality.

- Permitted top-level source directories: `commands/`, `db/`, `utils/`.
- Clean Architecture, layered architectures, or additional abstraction directories are
  PROHIBITED unless a violation is explicitly justified in the feature's plan.md
  Complexity Tracking table.
- Import direction MUST be one-way: `commands/` MAY import from `db/` and `utils/`;
  `db/` and `utils/` MUST NOT import from `commands/`.

### IV. Code Style

Functional style over classes; pure functions wherever possible.

- Classes are PROHIBITED unless required to wrap a third-party API.
- Naming is NON-NEGOTIABLE:
  - `camelCase` for all variables and functions.
  - `PascalCase` for types and interfaces only.
- Side effects MUST be isolated at command entry points; `db/` and `utils/` functions
  MUST be pure or explicitly documented as impure with a rationale comment.

### V. CLI Framework

Commander.js is the ONLY permitted CLI argument-parsing framework.

- All commands and sub-commands MUST be registered through Commander's API.
- Argument and option validation MUST be declared within Commander definitions, not
  scattered across business logic.
- Direct `process.argv` parsing is PROHIBITED.

### VI. Error Handling

Errors MUST never expose implementation details to the user.

- Stack traces MUST NOT appear in stdout or stderr in any user-facing code path.
- Every user-facing error message MUST be clear, concise, and actionable.
- Exit codes MUST follow Unix convention: `0` for success, `1` for any error.
- Unhandled promise rejections and uncaught exceptions MUST be caught at the top-level
  entry point and converted to a user-friendly message before exit.

## Technology Stack

| Concern | Choice |
|---|---|
| Language | TypeScript (strict) |
| Runtime | Node.js LTS |
| CLI framework | Commander.js |
| Database | SQLite via `better-sqlite3` |
| Direct execution | `tsx` |
| User data directory | `~/.task-cli/` |

## Development Workflow

- Every feature MUST begin with `/speckit-specify` before any code is written.
- `/speckit-plan` MUST be run before implementation; any deviation from the flat
  three-directory structure MUST be recorded in the plan's Complexity Tracking table.
- All new commands MUST be declared in `commands/` and registered through the
  Commander.js entry point.
- A feature is NOT complete until it passes manual CLI testing covering the golden path
  and at least one error path.

## Governance

This constitution supersedes all other conventions within this project.

- Amendments require: a written rationale, a SemVer bump (MAJOR for principle
  removal or redefinition; MINOR for additions or material expansions; PATCH for
  clarifications and wording fixes), and an updated `Last Amended` date.
- Every implementation plan MUST include a Constitution Check verifying compliance
  with Principles I–VI before Phase 0 research begins.
- Complexity violations MUST appear in the plan's Complexity Tracking table and be
  approved before implementation starts.
- Runtime development guidance lives in `CLAUDE.md` at the project root.

**Version**: 1.0.0 | **Ratified**: 2026-05-05 | **Last Amended**: 2026-05-05
