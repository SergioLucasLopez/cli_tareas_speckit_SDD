# Research: Task CLI — Gestión de Tareas Personales

**Branch**: `001-task-cli-core` | **Date**: 2026-05-07
**Purpose**: Resolve technical unknowns before design phase.

All core technology choices are pre-resolved by the project constitution (v1.0.0).
Research here documents the specific patterns and decisions that shape the implementation.

---

## Decision 1: Binary Entry Point (`task` command)

**Decision**: Use `#!/usr/bin/env tsx` shebang in `src/index.ts` and register it as
the `task` binary via `package.json#bin`. Install locally with `npm link`.

**package.json snippet**:
```json
{
  "name": "task-cli",
  "bin": { "task": "src/index.ts" },
  "scripts": { "dev": "tsx src/index.ts" }
}
```

**Rationale**: tsx executes TypeScript files directly without a compile step, matching
constitution Principle I. `npm link` creates a global symlink so `task` is available
in the PATH. The shebang works on macOS and Linux natively; on Windows use Git Bash,
WSL, or run `npx tsx src/index.ts` directly.

**Alternatives considered**:
- Pre-compile to JS with `tsc` and point bin to `dist/`: rejected — adds a build step
  and breaks the "direct execution" requirement of the constitution.
- Use `ts-node` instead of `tsx`: rejected — `tsx` is faster and has better ESM support.

---

## Decision 2: Database Bootstrap Strategy

**Decision**: On every invocation, `db/init.ts` checks for and creates `~/.task-cli/`
and `tasks.db` if absent, using `fs.mkdirSync({ recursive: true })` and
`better-sqlite3`'s `CREATE TABLE IF NOT EXISTS`. The DB connection is opened once and
exported as a singleton module-level constant.

**Rationale**: Synchronous fs and better-sqlite3 APIs allow a simple top-level
bootstrap with no async ceremony. `CREATE TABLE IF NOT EXISTS` is idempotent — no
migration system needed for a single-table schema at v1.

**Alternatives considered**:
- Lazy init (only create DB on first write): rejected — complicates `list` command
  (read-only commands also need the table to exist).
- Migration framework (e.g., `db-migrate`): rejected — premature for a single table
  with no planned schema changes in this version.

---

## Decision 3: Commander.js Command Structure

**Decision**: Each command is defined in its own file under `commands/` and exported
as a `Command` object. `src/index.ts` imports all five and registers them with the
root program.

**Pattern**:
```typescript
// commands/add.ts
import { Command } from 'commander'
export const addCommand = new Command('add')
  .description('...')
  .argument('<title>', '...')
  .option('--priority <level>', '...', 'medium')
  .option('--description <text>', '...')
  .action((title, options) => { ... })
```

**Rationale**: One file per command keeps each concern isolated and independently
readable. Commander's `.command()` chaining keeps registration declarative in index.ts.

**Alternatives considered**:
- Single file for all commands: rejected — violates single-responsibility and becomes
  unwieldy as commands grow.
- Class-based command handlers: rejected — constitution Principle IV prohibits classes.

---

## Decision 4: Table Formatter for `list`

**Decision**: Implement a minimal manual table formatter in `utils/table.ts` using
`String.prototype.padEnd` for column alignment. No external table library.

**Rationale**: The `list` output has exactly 5 fixed columns with predictable max widths.
A ~30-line manual formatter avoids an additional runtime dependency (e.g., `cli-table3`)
while still producing clean aligned output. Keeps the dependency tree minimal.

**Alternatives considered**:
- `cli-table3`: capable library but adds ~50KB and a dependency to maintain; rejected
  for this scope.
- `console.table`: not available in Node.js without importing `console`; output format
  not customizable; rejected.

---

## Decision 5: State Transition Enforcement

**Decision**: Define an immutable transition map as a plain object literal in `db/tasks.ts`.
The `updateStatus` function looks up the current status, checks if the target status is
in the allowed set, and returns an error string if not (no throw — callers handle exit).

**Valid transitions map**:
```
todo        → [in-progress]
in-progress → [done, todo]
done        → [in-progress]
```

**Rationale**: A plain object is the simplest correct structure; no state machine library
needed. Returning error strings (rather than throwing) keeps `db/tasks.ts` pure —
side-effect-free except for the DB write.

**Alternatives considered**:
- Throw exceptions from db layer: rejected — would require try/catch in every command
  and makes the control flow less explicit.
- `xstate` or similar library: massively over-engineered for 3 states; rejected.

---

## Decision 6: Error Handling Pattern

**Decision**: `utils/errors.ts` exports a single `exitWithError(message: string): never`
function that writes to stderr and calls `process.exit(1)`. A top-level uncaught
exception handler in `src/index.ts` catches anything unexpected and routes through the
same function. Stack traces are never printed.

**Rationale**: Centralizing exit logic ensures constitution Principle VI is enforced
uniformly. The `never` return type lets TypeScript understand control flow correctly
after the call (no need for `return` after `exitWithError(...)`).

**Alternatives considered**:
- Throw and catch at each command level: rejected — duplicates the try/catch pattern
  five times and risks a stack trace leaking if one catch is missed.
