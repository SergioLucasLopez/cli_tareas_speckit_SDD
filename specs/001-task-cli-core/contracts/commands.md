# CLI Command Contracts: task-cli

**Branch**: `001-task-cli-core` | **Date**: 2026-05-07
**Binary**: `task` (registered via `package.json#bin`)

All commands follow these universal contracts:
- Exit code `0` on success, `1` on any error.
- Errors go to stderr; normal output goes to stdout.
- No stack traces are ever printed.
- Invalid option values are rejected with a descriptive message listing valid choices.

---

## `task add <title>`

Create a new task.

```
task add <title> [options]

Arguments:
  <title>                  Task title (required, non-empty)

Options:
  -p, --priority <level>   Priority level: high | medium | low  (default: "medium")
  -d, --description <text> Optional description

Exit codes:
  0  Task created successfully
  1  Missing/empty title, or invalid priority value
```

**Stdout on success**:
```
Task #<id> created: "<title>"
```

---

## `task list`

List all tasks in a table, newest first.

```
task list [options]

Options:
  -s, --status <status>    Filter by status: todo | in-progress | done
  -p, --priority <level>   Filter by priority: high | medium | low

Exit codes:
  0  Always (even if no tasks match filters)
  1  Invalid filter value
```

**Stdout on success (tasks found)**:
```
ID   Title                          Status       Priority   Created
─────────────────────────────────────────────────────────────────────
1    Preparar presentación          todo         medium     2026-05-07 14:30
```

**Stdout when no tasks match**:
```
No tasks found.
```

---

## `task status <id> <newStatus>`

Change the status of a task.

```
task status <id> <newStatus>

Arguments:
  <id>          Task ID (positive integer)
  <newStatus>   Target status: todo | in-progress | done

Exit codes:
  0  Status updated successfully
  1  Task not found, invalid ID, invalid status value, or invalid transition
```

**Stdout on success**:
```
Task #<id> status updated: <oldStatus> → <newStatus>
```

**Stderr on invalid transition** (e.g., `todo → done` or `done → todo`):
```
Cannot transition from '<current>' to '<target>'.
Allowed transitions from '<current>': <comma-separated list>
```

Valid transitions reference:
- `todo` → `in-progress`
- `in-progress` → `done`, `todo`
- `done` → `in-progress`

---

## `task update <id>`

Update one or more fields of an existing task.

```
task update <id> [options]

Arguments:
  <id>                     Task ID (positive integer)

Options:
  -t, --title <text>       New title (non-empty)
  -d, --description <text> New description (empty string "" clears description)
  -p, --priority <level>   New priority: high | medium | low

Exit codes:
  0  Task updated successfully (or warning if no fields provided)
  1  Task not found, invalid ID, empty title, or invalid priority
```

**Stdout on success**:
```
Task #<id> updated.
```

**Stdout when no options provided** (warning, exit 0):
```
Nothing to update. Specify at least one of: --title, --description, --priority
```

---

## `task delete <id>`

Delete a task permanently.

```
task delete <id> [options]

Arguments:
  <id>          Task ID (positive integer)

Options:
  -f, --force   Skip confirmation prompt and delete immediately

Exit codes:
  0  Task deleted (or deletion cancelled by user)
  1  Task not found or invalid ID
```

**Confirmation prompt (without --force)**:
```
Delete task #<id> "<title>"? (y/N): 
```
- `y` or `Y`: deletes and prints `Task #<id> deleted.`
- Anything else: prints `Deletion cancelled.` and exits 0.

**Stdout on success (with --force or confirmed)**:
```
Task #<id> deleted.
```
